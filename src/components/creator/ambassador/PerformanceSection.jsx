import { useMemo, useState } from "react";
import { Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { number } from "@/lib/format";

const VIEWS = [
  { id: "clicks", label: "Clicks" },
  { id: "products", label: "My Top Products" },
  { id: "links", label: "My Top Links" },
];

export default function PerformanceSection({ links = [], loading = false }) {
  const [view, setView] = useState("clicks");

  const data = useMemo(() => {
    const rows = links.map((link) => ({
      name: link.product_title || link.product_handle || "Link",
      value: Number(link.clicks) || 0,
    }));

    if (view === "products") {
      const totals = new Map();
      rows.forEach((row) => totals.set(row.name, (totals.get(row.name) || 0) + row.value));
      return [...totals.entries()]
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);
    }

    return [...rows].sort((a, b) => b.value - a.value).slice(0, view === "links" ? 5 : 8);
  }, [links, view]);

  const total = data.reduce((sum, row) => sum + row.value, 0);

  return (
    <section>
      <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">Performance</h2>

      <div className="mt-3 flex flex-wrap items-center gap-1 rounded-full border border-neutral-200 bg-white p-1">
        {VIEWS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setView(item.id)}
            className={
              view === item.id
                ? "rounded-full bg-neutral-900 px-3.5 py-1.5 text-[11px] font-semibold text-neutral-50"
                : "rounded-full px-3.5 py-1.5 text-[11px] font-medium text-neutral-500 transition hover:text-neutral-900"
            }
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="mt-3 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-[10px] uppercase tracking-[0.14em] text-neutral-400">Tracked clicks</p>
          <p className="text-[13px] font-semibold tabular-nums text-neutral-900">{number(total)}</p>
        </div>

        {loading ? (
          <div className="mt-4 h-[210px] animate-pulse rounded-xl bg-neutral-100" />
        ) : total === 0 ? (
          <div className="mt-4 flex h-[210px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 px-4 text-center">
            <p className="text-[12.5px] font-medium text-neutral-700">No clicks tracked yet</p>
            <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-neutral-500">
              Share a link and the clicks it collects will appear here.
            </p>
          </div>
        ) : (
          <div className="mt-3 h-[210px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -16 }}>
                <XAxis
                  dataKey="name"
                  interval={0}
                  tickLine={false}
                  axisLine={{ stroke: "#ececec" }}
                  tick={{ fontSize: 10, fill: "#8a8a8a" }}
                  tickFormatter={(value) => (value.length > 11 ? `${value.slice(0, 11)}…` : value)}
                />
                <YAxis
                  allowDecimals={false}
                  width={40}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 10, fill: "#8a8a8a" }}
                />
                <Tooltip
                  cursor={{ stroke: "#d4d4d4" }}
                  contentStyle={{
                    borderRadius: 12,
                    border: "1px solid #ececec",
                    fontSize: 12,
                    color: "#111111",
                  }}
                  formatter={(value) => [number(value), "Clicks"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#111111"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#111111" }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}