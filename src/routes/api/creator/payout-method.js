import { createFileRoute } from "@tanstack/react-router";
import { findAccess, readSession } from "@/lib/creator-session.server";
import { serviceClient } from "@/lib/privileged.server";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function unauthorized() {
  return Response.json(
    { success: false, code: "UNAUTHORIZED", message: "Your session expired. Please sign in again." },
    { status: 401 }
  );
}

/**
 * The PayPal address a creator connected for payouts. Stored on their own
 * access record and only ever returned to the signed-in creator.
 */
export const Route = createFileRoute("/api/creator/payout-method")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);
        if (!session) return unauthorized();

        const access = await findAccess(service, session.email);
        return Response.json({ success: true, paypal_email: access?.paypal_email || "" });
      },

      POST: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);
        if (!session) return unauthorized();

        const body = await request.json().catch(() => ({}));
        const paypalEmail = String(body.paypal_email || "")
          .trim()
          .toLowerCase()
          .slice(0, 160);

        if (!EMAIL_RE.test(paypalEmail)) {
          return Response.json(
            {
              success: false,
              code: "INVALID_EMAIL",
              message: "Enter the email address linked to your PayPal account.",
            },
            { status: 400 }
          );
        }

        const access = await findAccess(service, session.email);
        if (!access) {
          return Response.json(
            {
              success: false,
              code: "NOT_ACTIVATED",
              message: "Activate your creator access before connecting PayPal.",
            },
            { status: 403 }
          );
        }

        await service.entities.CreatorAccess.update(access.id, { paypal_email: paypalEmail });
        return Response.json({ success: true, paypal_email: paypalEmail });
      },
    },
  },
});