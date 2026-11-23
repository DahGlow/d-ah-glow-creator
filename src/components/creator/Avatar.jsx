import { initials } from "@/lib/format";
import { cn } from "@/lib/utils";

const SIZES = {
  sm: "h-9 w-9 text-[11px]",
  md: "h-10 w-10 text-[12px]",
  lg: "h-16 w-16 text-[18px]",
};

export default function Avatar({ name, username, size = "md", className }) {
  return (
    <span
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#f4dcbc] via-[#e4c39c] to-[#c39a6d] font-semibold tracking-wide text-[#1a1207] ring-1 ring-white/25",
        SIZES[size],
        className
      )}
    >
      {initials(name, username)}
    </span>
  );
}