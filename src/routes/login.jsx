import { createFileRoute } from "@tanstack/react-router";
import CreatorLogin from "@/components/creator/CreatorLogin";

export const Route = createFileRoute("/login")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Sign in · D'Ah Glow Creator" },
      {
        name: "description",
        content: "Sign in to the D'Ah Glow Creator portal with the email on your ambassador account.",
      },
    ],
  }),
  component: CreatorLogin,
});