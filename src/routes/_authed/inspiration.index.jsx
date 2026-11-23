import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_authed/inspiration/")({
  beforeLoad: () => {
    throw redirect({ to: "/inspiration/$topic", params: { topic: "get-inspired" } });
  },
});