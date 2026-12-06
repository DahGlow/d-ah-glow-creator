import { createFileRoute } from "@tanstack/react-router";
import {
  findAccess,
  randomHex,
  sessionCookie,
  sha256,
  SESSION_TTL_DEFAULT,
  SESSION_TTL_REMEMBERED,
} from "@/lib/creator-session.server";
import { callAmbassador } from "@/lib/store-api.server";
import { serviceClient } from "@/lib/privileged.server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const TRANSPORT_MESSAGES = {
  TIMEOUT: "The D'Ah Glow ambassador service did not answer in time. Please try again.",
  NETWORK_ERROR: "We could not connect to the D'Ah Glow ambassador service. Please try again.",
  ENDPOINT_UNAVAILABLE: "The D'Ah Glow ambassador service is not available right now.",
  BAD_RESPONSE: "The D'Ah Glow ambassador service returned an unexpected response.",
};

/**
 * Password sign-in against the store's ambassador API.
 * The amb_ token it returns is kept server-side in CreatorAccess and never
 * reaches the browser: only the HttpOnly session cookie does.
 */
export const Route = createFileRoute("/api/creator/auth/login")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || "").trim().toLowerCase();
        const password = String(body.password || "");
        const remember = body.remember !== false;

        if (!EMAIL_RE.test(email) || !password || password.length > 200) {
          return Response.json(
            {
              success: false,
              code: "VALIDATION_ERROR",
              message: "Enter your email and the password your ambassador manager gave you.",
            },
            { status: 400 }
          );
        }

        const service = serviceClient(context);

        // Only the email and password are forwarded; nothing else from the request.
        const { status, data } = await callAmbassador({
          action: "login",
          payload: { email, password },
        });

        if (!data?.success || !data?.token) {
          const code = data?.code;

          if (status === 401 || code === "UNAUTHORIZED" || code === "INVALID_CREDENTIALS") {
            return Response.json(
              {
                success: false,
                code: "INVALID_CREDENTIALS",
                message: "That email or password is not correct. Ask your ambassador manager to check it.",
              },
              { status: 401 }
            );
          }

          if (code === "AMBASSADOR_NOT_ACTIVE" || code === "AMBASSADOR_SUSPENDED") {
            return Response.json(
              {
                success: false,
                code,
                message:
                  data?.message ||
                  "Your D'Ah Glow Ambassador account is not active. Contact your ambassador manager.",
              },
              { status: 403 }
            );
          }

          if (status === 429 || code === "RATE_LIMITED") {
            return Response.json(
              {
                success: false,
                code: "RATE_LIMITED",
                message: "Too many attempts. Wait a moment and try again.",
              },
              { status: 429 }
            );
          }

          const transport = TRANSPORT_MESSAGES[code];
          if (transport) {
            return Response.json(
              { success: false, code, message: transport },
              { status: 502 }
            );
          }

          return Response.json(
            {
              success: false,
              code: code || "SIGN_IN_FAILED",
              message: data?.message || "We could not sign you in. Please try again.",
            },
            { status: 502 }
          );
        }

        const token = String(data.token);
        const profile = data.profile && typeof data.profile === "object" ? data.profile : {};

        const record = {
          email,
          ambassador_token: token,
          ambassador_username: profile.username || null,
          token_hint: token.slice(-4),
          status: "active",
        };

        const existing = await findAccess(service, email);
        if (existing) {
          await service.entities.CreatorAccess.update(existing.id, record);
        } else {
          await service.entities.CreatorAccess.create(record);
        }

        const ttl = remember ? SESSION_TTL_REMEMBERED : SESSION_TTL_DEFAULT;
        const rawToken = randomHex(32);

        await service.entities.CreatorSession.create({
          email,
          session_hash: await sha256(rawToken),
          expires_at: new Date(Date.now() + ttl * 1000).toISOString(),
          remembered: remember,
        });

        const response = Response.json({
          success: true,
          status: "active",
          profile: {
            username: profile.username || null,
            display_name: profile.display_name || null,
            email,
            commission_rate: profile.commission_rate ?? null,
          },
        });
        response.headers.append("Set-Cookie", sessionCookie(request, rawToken, ttl));
        return response;
      },
    },
  },
});