import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/creator-program-terms")({
  head: () => ({
    meta: [
      { title: "Creator Program Terms · D'Ah Glow" },
      { name: "description", content: "The terms that apply to D'Ah Glow creator campaigns and content." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["creator-program-terms"]} />,
});