import { createFileRoute } from "@tanstack/react-router";
import LegalDocument from "@/components/legal/LegalDocument";
import { LEGAL_DOCS } from "@/lib/legal";

export const Route = createFileRoute("/legal/terms-conditions")({
  head: () => ({
    meta: [
      { title: "Ambassador Program Terms & Conditions · D'Ah Glow" },
      { name: "description", content: "How the D'Ah Glow Ambassador Program works, from commissions to payouts." },
    ],
  }),
  component: () => <LegalDocument doc={LEGAL_DOCS["terms-conditions"]} />,
});