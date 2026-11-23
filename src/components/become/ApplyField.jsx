export const FIELD_CLASS =
  "h-12 w-full rounded-xl border border-[#e2e8f0] bg-white px-3.5 text-[14px] text-[#1a202c] placeholder:text-[#a0aec0] outline-none transition focus:border-[#111] focus:ring-2 focus:ring-[#111]/10";

export default function ApplyField({ label, required, hint, htmlFor, children, className }) {
  return (
    <div className={className}>
      {label ? (
        <label htmlFor={htmlFor} className="block text-[12.5px] font-semibold text-[#1a202c]">
          {label} {required ? <span className="text-[#e53e3e]">*</span> : null}
        </label>
      ) : null}
      <div className={label ? "mt-2" : ""}>{children}</div>
      {hint ? <p className="mt-1.5 text-[11.5px] leading-relaxed text-[#718096]">{hint}</p> : null}
    </div>
  );
}