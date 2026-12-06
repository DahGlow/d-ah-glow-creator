import { Link } from "@tanstack/react-router";
import { Check, Circle } from "lucide-react";
import { useStartedFlags } from "@/lib/getStarted";

function Step({ done, title, hint }) {
  return (
    <li className="flex items-start gap-3 border-b border-neutral-200 py-3 last:border-0">
      <span
        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
          done
            ? "border-emerald-600 bg-emerald-600 text-neutral-50"
            : "border-neutral-300 text-neutral-300"
        }`}
      >
        {done ? <Check className="h-3 w-3" strokeWidth={3} /> : <Circle className="h-1.5 w-1.5 fill-current" />}
      </span>
      <div className="min-w-0">
        <p className={`text-[13px] ${done ? "text-neutral-900" : "text-neutral-700"}`}>{title}</p>
        <p className="mt-0.5 text-[11.5px] leading-relaxed text-neutral-500">{hint}</p>
      </div>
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
    <div className="rounded-[22px] bg-gradient-to-br from-neutral-300 via-neutral-100 to-neutral-300 p-px shadow-[0_1px_2px_rgba(17,17,17,0.05)]">
      <div className="rounded-[21px] bg-white p-5 sm:p-6">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">
              Get started
            </h2>
            <p className="mt-1.5 text-[12px] text-neutral-500">
              {done === 3 ? "You're all set. Keep posting." : `${done} of 3 done`}
            </p>
          </div>
          <Link
            to="/inspiration"
            className="flex shrink-0 items-center rounded-full border border-neutral-300 px-3.5 py-1.5 text-[11.5px] font-medium text-neutral-800 transition hover:border-neutral-900 hover:text-neutral-900"
          >
            How to Guide
          </Link>
        </div>

        <ul className="mt-3">
          <Step done={picked} title="Pick a style to promote" hint="And get your commission-ready link!" />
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
      </div>
    </div>
  );
}