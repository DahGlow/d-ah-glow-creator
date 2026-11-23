import { cn } from "@/lib/utils";

export function PageHeading({ title, description, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <h1 className="font-display text-[30px] leading-tight text-white sm:text-[36px]">{title}</h1>
        {description ? (
          <p className="mt-1.5 max-w-xl text-[13px] leading-relaxed text-white/45">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex items-center gap-2">{actions}</div> : null}
    </div>
  );
}

export function SectionHeading({ title, hint, action, className }) {
  return (
    <div className={cn("flex items-end justify-between gap-3", className)}>
      <div>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">{title}</h2>
        {hint ? <p className="mt-1 text-[12px] text-white/40">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}