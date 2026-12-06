import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { MousePointerClick, ReceiptText, ShoppingBag, TrendingUp } from "lucide-react";
import { useAppearance } from "@/lib/appearance";
import { money, number } from "@/lib/format";

const VIEWS = [
  { id: "clicks", label: "Clicks" },
  { id: "products", label: "My Top Products" },
  { id: "links", label: "My Top Links" },
];

function Kpi({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-neutral-200 bg-white px-4 py-3.5">
      <span className="flex items-center gap-1.5 text-[9.5px] uppercase tracking-[0.14em] text-neutral-400">
        <Icon className="h-3 w-3" />
        {label}
      </span>
      <p className="mt-2 text-[18px] font-semibold tabular-nums text-neutral-900">{value}</p>
    </div>
  );
}

export default function PerformanceSection({ links = [], loading = false }) {
  const [view, setView] = useState("clicks");
  const { reduceMotion } = useAppearance();
  const dark = !reduceMotion;

  const totals = useMemo(() => {
    return links.reduce(
      (acc, link) => ({
        clicks: acc.clicks + (Number(link.clicks) || 0),
        orders: acc.orders + (Number(link.orders) || 0),
        revenue: acc.revenue + (Number(link.revenue) || 0),
        commission: acc.commission + (Number(link.commission) || 0),
      }),
      { clicks: 0, orders: 0, revenue: 0, commission: 0 }
    );
  }, [links]);

  const data = useMemo(() => {
    const rows = links.map((link) => ({
      name: link.product_title || link.product_handle || "Link",
      value: Number(link.clicks) || 0,
    }));

    if (view === "products") {
      const grouped = new Map();
      rows.forEach((row) => grouped.set(row.name, (grouped.get(row.name) || 0) + row.value));
      return [...grouped.entries()]
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value)
        .slice(0, 6);
    }

    return [...rows].sort((a, b) => b.value - a.value).slice(0, view === "links" ? 5 : 8);
  }, [links, view]);

  const total = data.reduce((sum, row) => sum + row.value, 0);
  const peak = Math.max(1, ...data.map((row) => row.value));

  const axisColor = dark ? "rgba(255,255,255,0.45)" : "#8a8a8a";
  const gridColor = dark ? "rgba(255,255,255,0.08)" : "#ededed";
  const lineColor = dark ? "#ebc9a0" : "#111111";

  return (
    <section>
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-900">Performance</h2>
          <p className="mt-1 text-[11.5px] text-neutral-500">
            Every click and order your links collect, tracked automatically.
          </p>
        </div>
        <span className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-neutral-500">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
          Tracking live
        </span>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Kpi icon={MousePointerClick} label="Clicks" value={number(totals.clicks)} />
        <Kpi icon={ShoppingBag} label="Orders" value={number(totals.orders)} />
        <Kpi icon={ReceiptText} label="Sales" value={money(totals.revenue)} />
        <Kpi icon={TrendingUp} label="Earned" value={money(totals.commission)} />
      </div>

      <div className="mt-2.5 rounded-2xl border border-neutral-200 bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1">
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
          <p className="text-[11px] text-neutral-500">
            <span className="font-semibold tabular-nums text-neutral-900">{number(total)}</span> clicks tracked
          </p>
        </div>

        {loading ? (
          <div className="mt-4 h-[200px] animate-pulse rounded-xl bg-neutral-100" />
        ) : total === 0 ? (
          <div className="mt-4 flex h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-neutral-200 px-4 text-center">
            <MousePointerClick className="h-5 w-5 text-neutral-300" />
            <p className="mt-2 text-[12.5px] font-medium text-neutral-700">No clicks tracked yet</p>
            <p className="mt-1 max-w-xs text-[11.5px] leading-relaxed text-neutral-500">
              Share a link and the clicks it collects will appear here.
            </p>
          </div>
        ) : (
          <>
            <div className="mt-3 h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 8, bottom: 0, left: -16 }}>
                  <defs>
                    <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={lineColor} stopOpacity={0.42} />
                      <stop offset="100%" stopColor={lineColor} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="name"
                    interval={0}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: axisColor }}
                    tickFormatter={(value) => (value.length > 11 ? `${value.slice(0, 11)}…` : value)}
                  />
                  <YAxis
                    allowDecimals={false}
                    width={40}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 10, fill: axisColor }}
                  />
                  <Tooltip
                    cursor={{ stroke: axisColor, strokeDasharray: "3 3" }}
                    contentStyle={{
                      borderRadius: 12,
                      border: "1px solid rgba(255,255,255,0.14)",
                      background: "#141414",
                      fontSize: 12,
                      color: "#ffffff",
                    }}
                    labelStyle={{ color: "rgba(255,255,255,0.6)" }}
                    formatter={(value) => [number(value), "Clicks"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="value"
                    stroke={lineColor}
                    strokeWidth={2}
                    fill="url(#perfFill)"
                    dot={{ r: 3, fill: lineColor, strokeWidth: 0 }}
                    activeDot={{ r: 5 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="mt-4 space-y-2.5">
              {data.slice(0, 4).map((row) => (
                <div key={row.name}>
                  <div className="flex items-center justify-between gap-3 text-[11.5px]">
                    <span className="truncate text-neutral-600">{row.name}</span>
                    <span className="shrink-0 font-semibold tabular-nums text-neutral-900">
                      {number(row.value)}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                    <div
                      className="h-full rounded-full bg-[#c9a678]"
                      style={{ width: `${Math.max(4, (row.value / peak) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}