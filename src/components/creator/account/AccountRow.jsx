export default function AccountRow({ label, value, hint }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-200 py-3 first:pt-0 last:border-0 last:pb-0">
      <p className="text-[11.5px] text-neutral-500">{label}</p>
      <div className="min-w-0 max-w-[62%] text-right">
        <p className="text-[12.5px] font-medium leading-relaxed text-neutral-900">{value || "Not set"}</p>
        {hint ? <p className="mt-0.5 text-[11px] leading-relaxed text-neutral-400">{hint}</p> : null}
      </div>
    </div>
  );
}