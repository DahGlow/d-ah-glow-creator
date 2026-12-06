import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/privacy-notice")({
  head: () => ({
    meta: [
      { title: "Privacy Notice & Notice at Collection · D'Ah Glow" },
      { name: "description", content: "Categories of personal information D'Ah Glow collects and the rights you have." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["privacy-notice"]} />,
});