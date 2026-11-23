import { Link } from "@tanstack/react-router";
import { Check, ChevronDown, Circle, Sparkles } from "lucide-react";
import GlassCard from "@/components/creator/GlassCard";
import { useStartedFlags } from "@/lib/getStarted";

function Step({ done, title, hint }) {
  return (
    <li className="flex items-start gap-3 border-b border-white/8 py-3 last:border-0">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
          done ? "bg-emerald-400/20 text-emerald-300" : "bg-white/8 text-white/30"
        }`}
      >
        {done ? <Check className="h-3 w-3" /> : <Circle className="h-2 w-2" />}
      </span>
      <div className="min-w-0">
        <p className={`text-[13px] ${done ? "text-white/85" : "text-white/60"}`}>{title}</p>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/40">{hint}</p>
      </div>
      {done ? (
        <span className="ml-auto shrink-0 text-[10px] uppercase tracking-[0.14em] text-emerald-300/80">
          Done
        </span>
      ) : null}
    </li>
  );
}

/**
 * Checklist that completes itself from what the creator actually does:
 * creating a link, opening Inspiration, and copying or sharing a link.
 */
export default function GetStarted({ linkCount = 0, clickCount = 0 }) {
  const flags = useStartedFlags();
  const picked = linkCount > 0;
  const inspired = Boolean(flags.inspired);
  const shared = Boolean(flags.shared) || clickCount > 0;
  const done = [picked, inspired, shared].filter(Boolean).length;

  return (
    <GlassCard className="p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="label-xs">Get started</p>
          <p className="mt-1.5 text-[12.5px] text-white/45">
            {done === 3 ? "You're all set. Keep posting." : `${done} of 3 done`}
          </p>
        </div>
        <Link
          to="/inspiration"
          className="glass-btn flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
        >
          <Sparkles className="h-3 w-3 text-[#ebc9a0]" />
          How to guide
        </Link>
      </div>

      <ul className="mt-3">
        <Step
          done={picked}
          title="Pick a style to promote"
          hint="And get your commission-ready link!"
        />
        <Step
          done={inspired}
          title="Get inspired by top creators"
          hint="Hooks, tips and examples for every format"
        />
        <Step
          done={shared}
          title="Create and share your first post"
          hint="Use your link, share with your followers and earn!"
        />
      </ul>

      {done < 3 ? (
        <Link
          to="/links"
          className="glass-btn mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl text-[12px]"
        >
          {picked ? "Copy my link" : "Create my first link"}
          <ChevronDown className="h-3 w-3 -rotate-90" />
        </Link>
      ) : null}
    </GlassCard>
  );
}