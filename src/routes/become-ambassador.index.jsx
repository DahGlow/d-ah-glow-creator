import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import CreatorNav from "@/components/become/CreatorNav";
import HeroStrip from "@/components/become/HeroStrip";
import StepsRow from "@/components/become/StepsRow";
import PlaybookSection from "@/components/become/PlaybookSection";
import FaqSection from "@/components/become/FaqSection";

export const Route = createFileRoute("/become-ambassador/")({
  head: () => ({
    meta: [
      { title: "D'Ah Glow Creators — Turn posts into cash" },
      {
        name: "description",
        content:
          "Join the D'Ah Glow ambassador program. Create content, share your referral link and earn 10% commission, paid bi-weekly.",
      },
    ],
  }),
  component: BecomeAmbassador,
});

function BecomeAmbassador() {
  return (
    <div className="min-h-screen bg-white text-[#1a1a1a]">
      <CreatorNav />
      <HeroStrip />

      <section className="mx-auto w-full max-w-3xl px-4 pb-14 pt-12 text-center sm:px-6 sm:pt-16">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#9a9a9a]">
          Join our ambassador program
        </p>
        <h1 className="mt-4 text-[42px] font-extrabold uppercase leading-[0.95] tracking-[-0.02em] sm:text-[64px]">
          Turn posts into cash
        </h1>
        <Link
          to="/become-ambassador/apply"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#111111] px-9 py-4 text-[14px] font-semibold text-white transition hover:bg-black"
        >
          Join
          <ArrowRight className="h-4 w-4" />
        </Link>
        <p className="mt-5 text-[12.5px] text-[#757575]">
          Already an ambassador?{" "}
          <Link to="/login" className="font-semibold text-[#1a1a1a] underline underline-offset-2">
            Sign In
          </Link>
        </p>
      </section>

      <div className="border-y border-[#ececec]">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
          <StepsRow />
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <PlaybookSection />
      </div>

      <div className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6">
        <FaqSection />
      </div>

      <footer className="border-t border-[#ececec] py-8">
        <p className="text-center text-[11.5px] text-[#9a9a9a]">© D&apos;Ah Glow · Creators</p>
      </footer>
    </div>
  );
}