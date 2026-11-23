import { cn } from "@/lib/utils";

export default function StatTile({ label, value, hint, tone = "default", className }) {
  const toneClass =
    tone === "gold"
      ? "text-[#ebc9a0]"
      : tone === "green"
        ? "text-emerald-300/90"
        : tone === "amber"
          ? "text-amber-300/90"
          : "text-white";

  return (
    <div className={cn("glass-tile rounded-2xl px-4 py-4", className)}>
      <p className="label-xs">{label}</p>
      <p className={cn("mt-2 font-display text-[26px] leading-none", toneClass)}>{value}</p>
      {hint ? <p className="mt-1.5 text-[11px] leading-snug text-white/40">{hint}</p> : null}
    </div>
  );
}