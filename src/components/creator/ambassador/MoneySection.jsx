import { Link } from "@tanstack/react-router";
import { money } from "@/lib/format";

const ITEMS = [
  { key: "available", label: "Available", tone: "text-emerald-700" },
  { key: "pending", label: "Pending", tone: "text-amber-700" },
  { key: "lifetime", label: "Lifetime", tone: "text-neutral-900" },
];

export default function MoneySection({ balance = {}, unavailable = false }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">My money</h2>
        <Link
          to="/earnings"
          className="text-[11.5px] font-medium text-neutral-500 transition hover:text-neutral-900"
        >
          See details &rsaquo;
        </Link>
      </div>

      <div className="mt-3 grid grid-cols-3 divide-x divide-neutral-200 rounded-2xl border border-neutral-200 bg-white">
        {ITEMS.map((item) => (
          <div key={item.key} className="px-4 py-4">
            <p className="text-[10px] uppercase tracking-[0.14em] text-neutral-400">{item.label}</p>
            <p className={`mt-1.5 text-[17px] font-semibold tabular-nums sm:text-[20px] ${item.tone}`}>
              {unavailable ? "—" : money(balance[item.key])}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}