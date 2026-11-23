import { createFileRoute } from "@tanstack/react-router";
import { Check, Mail, X } from "lucide-react";
import GlassCard from "@/components/creator/GlassCard";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const Route = createFileRoute("/_authed/support")({
  head: () => ({ meta: [{ title: "Help & support · D'Ah Glow Creator" }] }),
  component: SupportPage,
});

const DOS = [
  "Share your own referral link on every post that features the product.",
  "Post authentic photos and videos of how you style D'Ah Glow pieces.",
  "Disclose that your link is an affiliate link where your audience expects it.",
  "Check the product page before posting so the item is still available.",
];

const DONT = [
  "Do not share another ambassador's link or username.",
  "Do not promise discounts, prices or stock levels that D'Ah Glow has not confirmed.",
  "Do not run paid ads on D'Ah Glow brand terms without approval.",
  "Do not post content that misrepresents the product or its fit.",
];

const FAQS = [
  {
    q: "How quickly can I get my link?",
    a: "Instantly. Paste a D'Ah Glow product URL in Create link. We check eligibility with the live catalog, then generate your personal referral link.",
  },
  {
    q: "Is there a minimum follower count?",
    a: "No. Creator access is by invitation: your ambassador profile must be active with D'Ah Glow.",
  },
  {
    q: "How is my commission calculated?",
    a: "D'Ah Glow calculates commission on the discounted line subtotal of paid orders attributed to your link. Your rate is shown on your profile.",
  },
  {
    q: "When do commissions become available?",
    a: "New commissions stay pending through the hold period, then move to your available balance so you can request a payout.",
  },
  {
    q: "How do payouts work?",
    a: "Request a payout once you reach the minimum. A payout is marked paid only after the transfer actually happens, and you can only have one open request at a time.",
  },
];

function SupportPage() {
  return (
    <div className="space-y-6">
      <PageHeading
        title="Help & support"
        description="Guidelines, answers and who to ask when something looks off."
      />

      <div className="grid gap-3 sm:grid-cols-2">
        <GlassCard className="p-5">
          <SectionHeading title="What to do" />
          <ul className="mt-3.5 space-y-2.5">
            {DOS.map((item) => (
              <li key={item} className="flex gap-2.5 text-[12.5px] leading-relaxed text-white/60">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300/80" />
                {item}
              </li>
            ))}
          </ul>
        </GlassCard>

        <GlassCard className="p-5">
          <SectionHeading title="What to avoid" />
          <ul className="mt-3.5 space-y-2.5">
            {DONT.map((item) => (
              <li key={item} className="flex gap-2.5 text-[12.5px] leading-relaxed text-white/60">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-red-300/80" />
                {item}
              </li>
            ))}
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="p-5">
        <SectionHeading title="FAQs" />
        <Accordion type="single" collapsible className="mt-2">
          {FAQS.map((item, index) => (
            <AccordionItem key={item.q} value={`faq-${index}`} className="border-white/8">
              <AccordionTrigger className="py-3.5 text-left text-[13px] font-normal text-white/80 hover:no-underline">
                {item.q}
              </AccordionTrigger>
              <AccordionContent className="pb-4 text-[12.5px] leading-relaxed text-white/50">
                {item.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </GlassCard>

      <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="flex items-start gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/6 text-white/60">
            <Mail className="h-4 w-4" />
          </span>
          <div>
            <p className="text-[13px] font-medium text-white/90">Still stuck?</p>
            <p className="mt-0.5 text-[12px] leading-relaxed text-white/45">
              Message your D&apos;Ah Glow ambassador manager. They can check your profile, commission rate
              and payouts on the admin side.
            </p>
          </div>
        </div>
        <span className="rounded-full border border-white/12 px-3 py-1.5 text-[11px] text-white/45">
          Ambassador support
        </span>
      </GlassCard>
    </div>
  );
}