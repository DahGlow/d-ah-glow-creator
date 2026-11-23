import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Heart, MessageCircle, Send, X } from "lucide-react";

const DO = ["Must have clear product shots", "Must have great lighting", "Must be focused on the product"];
const DONT = ["No selfies", "No heavy filters", "No static images"];

function Phone({ side = "left" }) {
  return (
    <div
      className={`w-[150px] rounded-[26px] border border-white/15 bg-[#1c1c1c] p-2 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] sm:w-[168px] ${
        side === "left" ? "rotate-[-6deg]" : "rotate-[5deg]"
      }`}
    >
      <div className="overflow-hidden rounded-[20px] bg-black">
        <div className="flex items-center gap-2 border-b border-white/10 px-3 py-2.5">
          <span className="h-6 w-6 rounded-full bg-gradient-to-br from-[#ebc9a0] to-[#a97c4c]" />
          <span className="text-[10px] font-semibold text-white/90">dahglow</span>
        </div>
        <div className="relative aspect-[4/5] bg-gradient-to-br from-[#3a3a3a] to-[#161616]">
          <span className="absolute left-2 top-2 rounded bg-black/60 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.16em] text-white/80">
            {side === "left" ? "Do this" : "Don't do this"}
          </span>
        </div>
        <div className="flex items-center gap-3 px-3 py-2 text-white/80">
          <Heart className="h-3.5 w-3.5" />
          <MessageCircle className="h-3.5 w-3.5" />
          <Send className="h-3.5 w-3.5" />
          <span className="ml-auto text-[8px] text-white/45">3,629 likes</span>
        </div>
        <ul className="space-y-1.5 px-3 pb-3">
          {(side === "left" ? DO : DONT).map((line) => (
            <li key={line} className="flex items-start gap-1.5 text-[8.5px] leading-snug text-white/70">
              {side === "left" ? (
                <Check className="mt-[1px] h-2.5 w-2.5 shrink-0 text-emerald-400" />
              ) : (
                <X className="mt-[1px] h-2.5 w-2.5 shrink-0 text-red-400" />
              )}
              {line}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function PlaybookSection() {
  return (
    <section className="rounded-[28px] bg-[#111111] px-6 py-10 sm:px-10 sm:py-12">
      <div className="grid items-center gap-10 md:grid-cols-2">
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <Phone side="left" />
          <Phone side="right" />
        </div>

        <div>
          <h2 className="max-w-md text-[30px] font-extrabold uppercase leading-[1.05] tracking-[-0.01em] text-white sm:text-[38px]">
            Access the 1% top playbook
          </h2>
          <ul className="mt-6 space-y-3">
            {[
              "Pulse of today's trending content",
              "The best hooks, scripts, and lines",
              "Curated lists of winning posts",
            ].map((line) => (
              <li key={line} className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-white/75">
                <Check className="mt-[3px] h-4 w-4 shrink-0 text-[#ebc9a0]" />
                {line}
              </li>
            ))}
          </ul>
          <Link
            to="/become-ambassador/apply"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-[13px] font-semibold text-[#111111] transition hover:bg-[#f2f2f2]"
          >
            Join the program
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}