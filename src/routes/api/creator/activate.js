import { createFileRoute } from "@tanstack/react-router";
import { findAccess, readSession } from "@/lib/creator-session.server";
import { callAmbassador } from "@/lib/store-api.server";

export const Route = createFileRoute("/api/creator/activate")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const base44 = context.getBase44();
        const service = base44.asServiceRole;
        const session = await readSession(request, base44);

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

        if (
          data?.code === "ENDPOINT_UNAVAILABLE" ||
          data?.code === "NETWORK_ERROR" ||
          data?.code === "BAD_RESPONSE"
        ) {
          return Response.json(
            {
              success: false,
              code: data.code,
              message:
                "We could not reach the D'Ah Glow ambassador service to verify that token. Please try again in a few minutes.",
            },
            { status: 503 }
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