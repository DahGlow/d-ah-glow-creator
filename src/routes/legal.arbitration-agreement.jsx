import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/arbitration-agreement")({
  head: () => ({
    meta: [
      { title: "Arbitration Agreement · D'Ah Glow" },
      { name: "description", content: "How disputes with D'Ah Glow are resolved, including the class action waiver." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["arbitration-agreement"]} />,
});