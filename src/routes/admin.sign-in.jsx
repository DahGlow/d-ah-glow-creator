import { createFileRoute } from "@tanstack/react-router";
import { LoginPage } from "@/components/auth/LoginPage";

export const Route = createFileRoute("/admin/sign-in")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin sign in · D'Ah Glow" }] }),
  component: LoginPage,
});