import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function CreatorNav({ backTo, showJoin = true }) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#ececec] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[62px] w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5">
          {backTo ? (
            <Link
              to={backTo}
              aria-label="Back"
              className="flex h-8 w-8 items-center justify-center rounded-full text-[#1a1a1a] transition hover:bg-[#f2f2f2]"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
          ) : null}
          <Link to="/become-ambassador" className="flex min-w-0 items-baseline gap-2">
            <span className="truncate text-[14px] font-extrabold uppercase tracking-[0.01em] text-[#1a1a1a] sm:text-[15px]">
              D&apos;Ah Glow
            </span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.3em] text-[#9a9a9a] sm:inline">
              Creators
            </span>
          </Link>
        </div>

        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          <Link to="/login" className="text-[13px] font-semibold text-[#1a1a1a] hover:underline">
            Sign In
          </Link>
          {showJoin ? (
            <Link
              to="/become-ambassador/apply"
              className="rounded-full bg-[#111111] px-5 py-2.5 text-[12.5px] font-semibold text-white transition hover:bg-black"
            >
              Join
            </Link>
          ) : null}
        </div>
      </div>
    </header>
  );
}