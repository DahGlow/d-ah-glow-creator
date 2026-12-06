import { createFileRoute } from "@tanstack/react-router";
import {
  asList,
  randomHex,
  sessionCookie,
  sha256,
  SESSION_TTL_DEFAULT,
  SESSION_TTL_REMEMBERED,
} from "@/lib/creator-session.server";
import { resolveAccess } from "@/lib/creator-access.server";
import { serviceClient } from "@/lib/privileged.server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const Route = createFileRoute("/api/creator/auth/verify-code")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || "").trim().toLowerCase();
        const code = String(body.code || "").replace(/\D/g, "").slice(0, 6);
        const remember = body.remember !== false;

        if (!EMAIL_RE.test(email) || code.length !== 6) {
          return Response.json(
            { success: false, code: "INVALID_CODE", message: "Enter the six-digit code we emailed you." },
            { status: 400 }
          );
        }

        const service = serviceClient(context);

        const rows = asList(
          await service.entities.CreatorLoginCode.filter(
            { email, consumed: false },
            { sort: "-created_date", limit: 5 }
          )
        );
        const record = rows[0];

        if (!record) {
          return Response.json(
            {
              success: false,
              code: "INVALID_CODE",
              message: "Enter the code we emailed you, or request a new one.",
            },
            { status: 400 }
          );
        }

        if (new Date(record.expires_at).getTime() < Date.now()) {
          return Response.json(
            { success: false, code: "CODE_EXPIRED", message: "That code has expired. Request a new one." },
            { status: 400 }
          );
        }

        if ((record.attempts || 0) >= 5) {
          return Response.json(
            {
              success: false,
              code: "TOO_MANY_ATTEMPTS",
              message: "Too many attempts on this code. Request a new one.",
            },
            { status: 400 }
          );
        }

        if ((await sha256(`${code}:${email}`)) !== record.code_hash) {
          await service.entities.CreatorLoginCode
            .update(record.id, { attempts: (record.attempts || 0) + 1 })
            .catch(() => {});
          return Response.json(
            {
              success: false,
              code: "INVALID_CODE",
              message: "That code is not correct. Check the email and try again.",
            },
            { status: 400 }
          );
        }

        await service.entities.CreatorLoginCode.update(record.id, { consumed: true }).catch(() => {});

        const ttl = remember ? SESSION_TTL_REMEMBERED : SESSION_TTL_DEFAULT;
        const rawToken = randomHex(32);

        await service.entities.CreatorSession.create({
          email,
          session_hash: await sha256(rawToken),
          expires_at: new Date(Date.now() + ttl * 1000).toISOString(),
          remembered: remember,
        });

        const resolved = await resolveAccess(service, email);

        const response = Response.json({
          success: true,
          status: resolved.status,
          message: resolved.message || null,
          warning: resolved.warning || null,
          profile: resolved.profile,
          balance: resolved.balance,
          settings: resolved.settings,
        });
        response.headers.append("Set-Cookie", sessionCookie(request, rawToken, ttl));
        return response;
      },
    },
  },
});