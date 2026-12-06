import { CheckCircle2, XCircle } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const DO = [
  "Disclose every paid post with #ad, #sponsored or “paid ambassador”.",
  "Share only the link generated for you in the Creator portal.",
  "Show the product honestly: fabric, fit and true-to-size details.",
  "Reply to comments and keep posting consistently.",
];

const AVOID = [
  "Buying followers, fake engagement or using bots.",
  "Coupon, cashback or deal sites without written approval.",
  "Bidding on D'Ah Glow brand keywords in paid search.",
  "Health, medical or guaranteed-results claims we cannot support.",
];

function List({ items, tone }) {
  return (
    <ul className="space-y-2 pb-4">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5 text-[12px] leading-relaxed text-neutral-600">
          <span className={`mt-0.5 ${tone}`}>
            {tone === "text-emerald-600" ? (
              <CheckCircle2 className="h-3.5 w-3.5" />
            ) : (
              <XCircle className="h-3.5 w-3.5" />
            )}
          </span>
          {item}
        </li>
      ))}
    </ul>
  );
}

export default function GuidelinesSection() {
  return (
    <section>
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">Guidelines</h2>

      <Accordion
        type="multiple"
        defaultValue={["do"]}
        className="mt-3 divide-y divide-neutral-200 rounded-2xl border border-neutral-200 bg-white px-4"
      >
        <AccordionItem value="do" className="border-0">
          <AccordionTrigger className="py-3.5 text-[12.5px] font-semibold text-neutral-900 hover:no-underline">
            <span className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              What to Do
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <List items={DO} tone="text-emerald-600" />
          </AccordionContent>
        </AccordionItem>

        <AccordionItem value="avoid" className="border-0">
          <AccordionTrigger className="py-3.5 text-[12.5px] font-semibold text-neutral-900 hover:no-underline">
            <span className="flex items-center gap-2">
              <XCircle className="h-4 w-4 text-red-600" />
              What to Avoid
            </span>
          </AccordionTrigger>
          <AccordionContent>
            <List items={AVOID} tone="text-red-600" />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    </section>
  );
}