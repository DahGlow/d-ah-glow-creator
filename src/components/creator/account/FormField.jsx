export const fieldClass = "glass-field h-[46px] w-full rounded-xl px-3.5 text-[13px]";
export const selectClass =
  "glass-field h-[46px] w-full rounded-xl px-3.5 text-[13px] [&>option]:bg-white [&>option]:text-neutral-900";

export default function FormField({ label, hint, children }) {
  return (
    <label className="block">
      <span className="label-xs block">{label}</span>
      <span className="mt-1.5 block">{children}</span>
      {hint ? <span className="mt-1.5 block text-[11px] leading-relaxed text-white/35">{hint}</span> : null}
    </label>
  );
}