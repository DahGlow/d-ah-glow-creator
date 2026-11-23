import { createFileRoute, Link } from "@tanstack/react-router";
import { Copy, Lightbulb, ListChecks, MessageSquareQuote, Video } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/creator/EmptyState";
import GlassCard from "@/components/creator/GlassCard";
import { SectionHeading } from "@/components/creator/Headings";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { copyText } from "@/lib/format";
import { topicBySlug } from "@/lib/inspiration";

export const Route = createFileRoute("/_authed/inspiration/$topic")({
  head: ({ params }) => {
    const topic = topicBySlug(params?.topic || "");
    return { meta: [{ title: `${topic?.title || "Inspiration"} · D'Ah Glow Creator` }] };
  },
  component: TopicPage,
});

function Bullets({ items }) {
  if (!items?.length) return null;
  return (
    <ul className="space-y-1.5">
      {items.map((item) => (
        <li key={item} className="flex gap-2 text-[12.5px] leading-relaxed text-white/65">
          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#ebc9a0]/70" />
          {item}
        </li>
      ))}
    </ul>
  );
}

function Hooks({ hooks }) {
  const copy = async (hook) => {
    const ok = await copyText(hook);
    if (ok) toast.success("Hook copied");
    else toast.error("We could not copy that hook.");
  };

  return (
    <div className="flex flex-wrap gap-2">
      {hooks.map((hook) => (
        <button
          key={hook}
          type="button"
          onClick={() => copy(hook)}
          className="glass-btn flex items-center gap-2 rounded-full px-3 py-1.5 text-left text-[11.5px]"
        >
          <Copy className="h-3 w-3 shrink-0 text-white/40" />
          {hook}
        </button>
      ))}
    </div>
  );
}

function TopicPage() {
  const { topic: slug } = Route.useParams();
  const topic = topicBySlug(slug);

  if (!topic) {
    return (
      <EmptyState
        icon={Lightbulb}
        title="That guide moved"
        description="Pick another format from the tabs above."
      />
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="font-display text-[26px] leading-tight text-white">{topic.title}</h2>
        <p className="mt-1.5 max-w-2xl text-[12.5px] leading-relaxed text-white/50">
          {topic.description}
        </p>
      </div>

      <GlassCard className="px-5 py-1">
        <Accordion type="multiple" defaultValue={["why", "film", "hooks", "tips"]}>
          <AccordionItem value="why" className="border-white/8">
            <AccordionTrigger className="text-[12.5px] text-white/85 hover:no-underline">
              <span className="flex items-center gap-2">
                <Lightbulb className="h-3.5 w-3.5 text-[#ebc9a0]" />
                Why it works
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <Bullets items={topic.why} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="film" className="border-white/8">
            <AccordionTrigger className="text-[12.5px] text-white/85 hover:no-underline">
              <span className="flex items-center gap-2">
                <Video className="h-3.5 w-3.5 text-[#ebc9a0]" />
                What to film
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <Bullets items={topic.film} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="hooks" className="border-white/8">
            <AccordionTrigger className="text-[12.5px] text-white/85 hover:no-underline">
              <span className="flex items-center gap-2">
                <MessageSquareQuote className="h-3.5 w-3.5 text-[#ebc9a0]" />
                Starter hooks
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <Hooks hooks={topic.hooks} />
            </AccordionContent>
          </AccordionItem>

          <AccordionItem value="tips" className="border-0">
            <AccordionTrigger className="text-[12.5px] text-white/85 hover:no-underline">
              <span className="flex items-center gap-2">
                <ListChecks className="h-3.5 w-3.5 text-[#ebc9a0]" />
                Tips
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <Bullets items={topic.tips} />
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      </GlassCard>

      <section className="space-y-3">
        <SectionHeading
          title="Use this format with your link"
          hint="Every video needs one commission-ready link"
        />
        <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
          <p className="max-w-md text-[12px] leading-relaxed text-white/45">
            Pick a piece, copy your link and post it with the hook you chose. Clicks and orders are
            tracked automatically on D&apos;Ah Glow.
          </p>
          <Link to="/links" className="glass-btn flex h-10 items-center rounded-xl px-4 text-[12px]">
            Go to my links
          </Link>
        </GlassCard>
      </section>
    </div>
  );
}