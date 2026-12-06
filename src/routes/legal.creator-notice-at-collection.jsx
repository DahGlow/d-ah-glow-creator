import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/creator-notice-at-collection")({
  head: () => ({
    meta: [
      { title: "Notice at Collection · D'Ah Glow" },
      { name: "description", content: "The personal information D'Ah Glow collects from creators and why." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["creator-notice-at-collection"]} />,
});