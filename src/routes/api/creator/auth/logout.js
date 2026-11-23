import { createFileRoute } from "@tanstack/react-router";
import { clearedSessionCookie, readSession } from "@/lib/creator-session.server";

export const Route = createFileRoute("/api/creator/auth/logout")({
  server: {
    handlers: {
      POST: async ({ request, context }) => {
        const service = context.getBase44().asServiceRole;
        const session = await readSession(request, context.getBase44());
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