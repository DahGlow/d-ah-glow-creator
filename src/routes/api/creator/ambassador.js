import { createFileRoute } from "@tanstack/react-router";
import { findAccess, readSession } from "@/lib/creator-session.server";
import { ALLOWED_ACTIONS, callAmbassador, pickPayload } from "@/lib/store-api.server";
import { serviceClient } from "@/lib/privileged.server";

export const Route = createFileRoute("/api/creator/ambassador")({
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
        const action = String(body.action || "");

        if (!ALLOWED_ACTIONS.includes(action)) {
          return Response.json(
            { success: false, code: "UNKNOWN_ACTION", message: "That action is not supported." },
            { status: 400 }
          );
        }

        const access = await findAccess(service, session.email);

        if (!access?.ambassador_token) {
          return Response.json(
            {
              success: false,
              code: "NOT_ACTIVATED",
              message: "Activate your creator access to continue.",
            },
            { status: 403 }
          );
        }

        const { status, data } = await callAmbassador({
          token: access.ambassador_token,
          action,
          payload: pickPayload(action, body),
        });

        if (status === 401) {
          return Response.json(
            {
              success: false,
              code: data?.code || "UNAUTHORIZED",
              message: data?.message || "Your creator access token is no longer valid.",
            },
            { status: 401 }
          );
        }

        return Response.json(data, { status: status === 0 ? 502 : 200 });
      },
    },
  },
});