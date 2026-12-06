import { createFileRoute } from "@tanstack/react-router";
import { applicationStatusPayload, readApplication } from "@/lib/application.server";
import { serviceClient } from "@/lib/privileged.server";

export const Route = createFileRoute("/api/apply/status")({
  server: {
    handlers: {
      GET: async ({ request, context }) => {
        const service = serviceClient(context);
        const application = await readApplication(request, service);

        if (!application) {
          return Response.json({ has_application: false });
        }

        return Response.json(applicationStatusPayload(application));
      },
    },
  },
});