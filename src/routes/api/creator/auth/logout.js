import { createFileRoute } from "@tanstack/react-router";
import { clearedSessionCookie, readSession } from "@/lib/creator-session.server";
import { serviceClient } from "@/lib/privileged.server";

export const Route = createFileRoute("/api/creator/auth/logout")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);
        if (session) {
          await service.entities.CreatorSession.delete(session.id).catch(() => {});
        }
        const response = Response.json({ success: true });
        response.headers.append("Set-Cookie", clearedSessionCookie(request));
        return response;
      },
    },
  },
});