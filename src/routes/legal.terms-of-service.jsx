import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/terms-of-service")({
  head: () => ({
    meta: [
      { title: "Terms of Service · D'Ah Glow" },
      { name: "description", content: "The terms that govern use of the D'Ah Glow store and Creator portal." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["terms-of-service"]} />,
});