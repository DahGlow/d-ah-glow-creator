import { createFileRoute } from "@tanstack/react-router";
import { asList, sha256 } from "@/lib/creator-session.server";
import {
  APPLY_TTL_SECONDS,
  EMAIL_RE,
  applyCookie,
  findApplicationByEmail,
  issueApplyToken,
} from "@/lib/application.server";
import { serviceClient } from "@/lib/privileged.server";

export const Route = createFileRoute("/api/apply/verify-code")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || "").trim().toLowerCase();
        const code = String(body.code || "").replace(/\D/g, "").slice(0, 6);

        if (!EMAIL_RE.test(email) || code.length !== 6) {
          return Response.json(
            { success: false, code: "INVALID_CODE", message: "Enter the six-digit code we emailed you." },
            { status: 400 }
          );
        }

        const service = serviceClient(context);

        const rows = asList(
          await service.entities.ApplicationCode.filter(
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
          await service.entities.ApplicationCode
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

        await service.entities.ApplicationCode.update(record.id, { consumed: true }).catch(() => {});

        // Reuse the record for this email so an applicant never ends up with two
        // applications; an approved or pending one keeps its status.
        let application = await findApplicationByEmail(service, email);
        if (!application) {
          application = await service.entities.AmbassadorApplication.create({
            email,
            status: "draft",
            email_verified: true,
            brands: [],
            extra_handles: [],
            other_links: [],
          });
        }

        const rawToken = await issueApplyToken(service, application.id);

        const response = Response.json({
          success: true,
          email,
          status: application.status || "draft",
        });
        response.headers.append("Set-Cookie", applyCookie(request, rawToken, APPLY_TTL_SECONDS));
        return response;
      },
    },
  },
});