import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const FAQ = [
  {
    q: "How quickly can I get my link?",
    a: "Once your application is approved you can sign in and create a referral link for any eligible product in a few seconds. Applications are reviewed within 48 hours.",
  },
  {
    q: "Is there a minimum follower count?",
    a: "Yes. At least one public Instagram or TikTok handle with 250+ followers is required. Your handle has to be public so we can confirm your content.",
  },
  {
    q: "How much can I earn?",
    a: "10% commission on every eligible D'Ah Glow product you sell through your link. Clicks are attributed to you for 30 days, and commission is calculated on the discounted product subtotal.",
  },
  {
    q: "When do I get paid?",
    a: "Payouts are processed bi-weekly once your balance reaches the $50 minimum. Commission becomes available after a 14-day hold, and you can request a payout from your creator portal.",
  },
  {
    q: "What kind of content should I create?",
    a: "Product-focused content: clear shots of the piece, good lighting, and styling that shows how it fits. No selfies, no heavy filters, and no static images.",
  },
  {
    q: "Can an ambassador convert to being paid per post?",
    a: "Yes, on a case-by-case basis. Speak to your ambassador manager about paid posts and campaigns once you have a track record through your referral link.",
  },
  {
    q: "Do I get free clothes or products gifted?",
    a: "Gifting depends on the campaign and stock at the time. Your ambassador manager will reach out when a gifting round opens for your niche.",
  },
];

export default function FaqSection() {
  return (
    <section className="mx-auto w-full max-w-3xl">
      <h2 className="text-center text-[24px] font-semibold text-[#1a1a1a] sm:text-[28px]">
        Frequently Asked Questions
      </h2>
      <Accordion type="single" collapsible className="mt-8">
        {FAQ.map((item) => (
          <AccordionItem key={item.q} value={item.q} className="border-b border-[#ececec]">
            <AccordionTrigger className="py-5 text-left text-[14.5px] font-semibold text-[#1a1a1a] hover:no-underline sm:text-[15px]">
              {item.q}
            </AccordionTrigger>
            <AccordionContent className="pb-5 text-[13.5px] leading-relaxed text-[#5f5f5f]">
              {item.a}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </section>
  );
}