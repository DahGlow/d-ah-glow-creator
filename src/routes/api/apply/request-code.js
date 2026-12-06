import { createFileRoute } from "@tanstack/react-router";
import { asList, sha256 } from "@/lib/creator-session.server";
import { EMAIL_RE } from "@/lib/application.server";
import { serviceClient } from "@/lib/privileged.server";

const CODE_TTL_MINUTES = 10;
const WINDOW_MINUTES = 15;
const MAX_PER_WINDOW = 5;
const COOLDOWN_SECONDS = 40;

export const Route = createFileRoute("/api/apply/request-code")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json().catch(() => ({}));
        const email = String(body.email || "").trim().toLowerCase();

        if (!EMAIL_RE.test(email)) {
          return Response.json(
            { success: false, message: "Enter the email address you want to apply with." },
            { status: 400 }
          );
        }

        const service = serviceClient(context);
        const now = Date.now();

        const recent = asList(
          await service.entities.ApplicationCode.filter(
            { email },
            { sort: "-created_date", limit: 20 }
          )
        );
        const inWindow = recent.filter(
          (row) => new Date(row.created_date).getTime() > now - WINDOW_MINUTES * 60000
        );

        if (inWindow.length >= MAX_PER_WINDOW) {
          return Response.json(
            { success: false, message: "Too many codes requested. Please try again in a few minutes." },
            { status: 429 }
          );
        }

        const last = recent[0];
        if (last) {
          const elapsed = now - new Date(last.created_date).getTime();
          if (elapsed < COOLDOWN_SECONDS * 1000) {
            const wait = Math.ceil((COOLDOWN_SECONDS * 1000 - elapsed) / 1000);
            return Response.json(
              { success: false, message: `Please wait ${wait} seconds before requesting a new code.` },
              { status: 429 }
            );
          }
        }

        const bytes = crypto.getRandomValues(new Uint8Array(4));
        const numeric = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
        const code = String(numeric % 1000000).padStart(6, "0");

        await service.entities.ApplicationCode.create({
          email,
          code_hash: await sha256(`${code}:${email}`),
          expires_at: new Date(now + CODE_TTL_MINUTES * 60000).toISOString(),
          attempts: 0,
          consumed: false,
        });

        try {
          await service.integrations.Core.SendEmail({
            to: email,
            template_name: "AmbassadorApplyCode",
            variables: { code },
            category: "transactional",
          });
        } catch {
          return Response.json({ success: true, delivery: "failed" });
        }

        return Response.json({ success: true, delivery: "sent" });
      },
    },
  },
});