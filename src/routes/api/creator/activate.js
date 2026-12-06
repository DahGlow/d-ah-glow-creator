import { createFileRoute } from "@tanstack/react-router";
import { findAccess, readSession } from "@/lib/creator-session.server";
import { callAmbassador } from "@/lib/store-api.server";
import { serviceClient } from "@/lib/privileged.server";

// One message per transport failure, so "endpoint not deployed", "no network",
// "timeout" and "unexpected response" are never reported as the same thing.
const TRANSPORT_MESSAGES = {
  ENDPOINT_UNAVAILABLE:
    "The D'Ah Glow ambassador service is not available yet, so your token could not be checked. Please contact your ambassador manager.",
  TIMEOUT: "The D'Ah Glow ambassador service did not answer in time. Please try again.",
  NETWORK_ERROR:
    "We could not connect to the D'Ah Glow ambassador service. Please try again in a few minutes.",
  BAD_RESPONSE:
    "The D'Ah Glow ambassador service returned an unexpected response, so your token could not be checked.",
};

export const Route = createFileRoute("/api/creator/activate")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);

        if (!session) {
          return Response.json(
            { success: false, code: "UNAUTHORIZED", message: "Your session expired. Please sign in again." },
            { status: 401 }
          );
        }

        const body = await request.json().catch(() => ({}));
        const token = String(body.token || "").trim();

        if (token.length < 12) {
          return Response.json(
            {
              success: false,
              code: "INVALID_TOKEN",
              message: "Paste the full creator access token from your D'Ah Glow manager.",
            },
            { status: 400 }
          );
        }

        const { status, data } = await callAmbassador({ token, action: "me" });

        if (status === 401 || data?.code === "UNAUTHORIZED") {
          return Response.json(
            {
              success: false,
              code: "INVALID_TOKEN",
              message: "That access token was not accepted. Ask your manager for a new one.",
            },
            { status: 400 }
          );
        }

        if (data?.code === "AMBASSADOR_NOT_ACTIVE" || data?.code === "AMBASSADOR_SUSPENDED") {
          return Response.json(
            {
              success: false,
              code: data.code,
              message:
                data.message ||
                "Your D'Ah Glow Ambassador account is not active. Contact your ambassador manager.",
            },
            { status: 403 }
          );
        }

        if (TRANSPORT_MESSAGES[data?.code]) {
          return Response.json(
            { success: false, code: data.code, message: TRANSPORT_MESSAGES[data.code] },
            { status: data.code === "TIMEOUT" ? 504 : 503 }
          );
        }

        if (!data?.success || !data?.profile) {
          return Response.json(
            {
              success: false,
              code: "INVALID_TOKEN",
              message: data?.message || "We could not verify that token. Please try again.",
            },
            { status: 400 }
          );
        }

        const profileEmail = String(data.profile.email || "").trim().toLowerCase();
        if (profileEmail && profileEmail !== session.email) {
          return Response.json(
            {
              success: false,
              code: "EMAIL_MISMATCH",
              message: "That token belongs to a different ambassador email. Sign in with that email instead.",
            },
            { status: 403 }
          );
        }

        const payload = {
          email: session.email,
          ambassador_token: token,
          ambassador_username: data.profile.username || "",
          token_hint: token.slice(-4),
          status: "active",
        };

        const existing = await findAccess(service, session.email);
        if (existing) {
          await service.entities.CreatorAccess.update(existing.id, payload);
        } else {
          await service.entities.CreatorAccess.create(payload);
        }

        return Response.json({
          success: true,
          status: "active",
          profile: data.profile,
          balance: data.balance || null,
          settings: data.settings || null,
        });
      },
    },
  },
});