import { cn } from "@/lib/utils";

export function PageHeading({ title, description, actions, className }) {
  return (
    <div className={cn("flex flex-wrap items-end justify-between gap-4", className)}>
      <div>
        <h1 className="text-[24px] font-semibold leading-tight tracking-[-0.01em] text-neutral-900 sm:text-[28px]">
          {title}
        </h1>
        {description ? (
          <p className="mt-1.5 max-w-xl text-[12.5px] leading-relaxed text-neutral-500">{description}</p>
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
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.18em] text-neutral-900">{title}</h2>
        {hint ? <p className="mt-1 text-[11.5px] text-neutral-500">{hint}</p> : null}
      </div>
      {action}
    </div>
  );
}