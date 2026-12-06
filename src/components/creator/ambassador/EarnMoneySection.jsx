import { Link } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Image } from "@/components/ui/image";
import { INSPIRATION_TOPICS } from "@/lib/inspiration";

const IMAGES = [
  "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=600&q=80",
  "https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?auto=format&fit=crop&w=600&q=80",
];

const CARDS = INSPIRATION_TOPICS.slice(0, 3).map((topic, index) => ({
  slug: topic.slug,
  title: topic.label,
  image: IMAGES[index % IMAGES.length],
}));

export default function EarnMoneySection() {
  return (
    <section>
      <div className="flex items-center justify-between gap-3 rounded-t-2xl bg-neutral-900 px-5 py-4">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-50">
          How-to earn money
        </h2>
        <Link
          to="/inspiration"
          className="text-[11.5px] font-medium text-neutral-300 transition hover:text-neutral-50"
        >
          All guides &rsaquo;
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-2 rounded-b-2xl border border-t-0 border-neutral-200 bg-white p-3">
        {CARDS.map((card) => (
          <Link
            key={card.slug}
            to="/inspiration/$topic"
            params={{ topic: card.slug }}
            className="group relative block aspect-[4/5] overflow-hidden rounded-xl bg-neutral-100"
          >
            <Image
              src={card.image}
              alt={card.title}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
            />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
            <span className="absolute left-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-neutral-900">
              <Play className="h-2.5 w-2.5 fill-current" />
            </span>
            <span className="absolute inset-x-2 bottom-2 text-[10.5px] font-medium leading-snug text-neutral-50">
              {card.title}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}