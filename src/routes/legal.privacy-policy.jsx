import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/privacy-policy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy · D'Ah Glow" },
      { name: "description", content: "What personal information D'Ah Glow collects and how it is used." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["privacy-policy"]} />,
});