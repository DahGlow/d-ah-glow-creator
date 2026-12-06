import { createFileRoute } from "@tanstack/react-router";
import { clearedSessionCookie, readSession } from "@/lib/creator-session.server";
import { resolveAccess } from "@/lib/creator-access.server";
import { serviceClient } from "@/lib/privileged.server";

export const Route = createFileRoute("/api/creator/session")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const service = serviceClient(context);
        const session = await readSession(request, service);

        if (!session) {
          const response = Response.json({ authenticated: false });
          response.headers.append("Set-Cookie", clearedSessionCookie(request));
          return response;
        }

        const resolved = await resolveAccess(service, session.email);

        return Response.json({
          authenticated: true,
          email: session.email,
          status: resolved.status,
          code: resolved.code || null,
          message: resolved.message || null,
          warning: resolved.warning || null,
          profile: resolved.profile,
          balance: resolved.balance,
          settings: resolved.settings,
          access: resolved.access
            ? { token_hint: resolved.access.token_hint || null, status: resolved.access.status || null }
            : null,
        });
      },
    },
  },
});