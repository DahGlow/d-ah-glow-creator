import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { findAccess } from "@/lib/creator-session.server";
import { serviceClient } from "@/lib/privileged.server";

const DECISIONS = ["approve", "reject", "save_token"];

function clean(value, max) {
  return String(value ?? "").trim().slice(0, max);
}

export const Route = createFileRoute("/api/admin/applications")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (context.user?.role !== "admin") {
          return Response.json(
            { success: false, code: "FORBIDDEN", message: "Only an admin can review applications." },
            { status: 403 }
          );
        }

        const body = await request.json().catch(() => ({}));
        const id = clean(body.id, 60);
        const decision = clean(body.decision, 20);
        const note = clean(body.note, 600);
        const token = clean(body.ambassador_token, 300);

        if (!id || !DECISIONS.includes(decision)) {
          return Response.json(
            { success: false, code: "INVALID", message: "That review action is not supported." },
            { status: 400 }
          );
        }

        const service = serviceClient(context);

        let application;
        try {
          application = await service.entities.AmbassadorApplication.get(id);
        } catch (error) {
          if (error?.status === 404) {
            return Response.json(
              { success: false, code: "NOT_FOUND", message: "That application no longer exists." },
              { status: 404 }
            );
          }
          throw error;
        }

        if (token && !/^amb_[A-Za-z0-9_-]{6,}$/.test(token)) {
          return Response.json(
            {
              success: false,
              code: "INVALID_TOKEN",
              message: "That does not look like an ambassador token (it starts with amb_).",
            },
            { status: 400 }
          );
        }

        const patch = { reviewer_note: note };
        if (decision === "approve") {
          patch.status = "approved";
          patch.reviewed_at = new Date().toISOString();
        }
        if (decision === "reject") {
          patch.status = "rejected";
          patch.reviewed_at = new Date().toISOString();
        }

        if (token && (decision === "approve" || decision === "save_token")) {
          const accessPayload = {
            email: application.email,
            ambassador_token: token,
            ambassador_username: application.email.split("@")[0],
            token_hint: token.slice(-4),
            status: "active",
          };
          const existing = await findAccess(service, application.email);
          if (existing) {
            await service.entities.CreatorAccess.update(existing.id, accessPayload);
          } else {
            await service.entities.CreatorAccess.create(accessPayload);
          }
          patch.token_hint = token.slice(-4);
        }

        const updated = await service.entities.AmbassadorApplication.update(id, patch);
        const { apply_token_hash, apply_token_expires_at, ...safe } = updated || {};
        return Response.json({ success: true, application: safe });
      },
    },
  },
});