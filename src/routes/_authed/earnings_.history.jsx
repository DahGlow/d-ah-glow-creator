import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ReceiptText } from "lucide-react";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import GlassCard from "@/components/creator/GlassCard";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { formatDate, listFrom, money } from "@/lib/format";

export const Route = createFileRoute("/_authed/earnings_/history")({
  head: () => ({ meta: [{ title: "Earning history · D'Ah Glow Creator" }] }),
  component: EarningHistoryPage,
});

const TABS = [
  { id: "all", label: "All" },
  { id: "paid", label: "Paid" },
  { id: "pending", label: "Pending" },
];

function statusOf(item) {
  return String(item.status || "pending").toLowerCase();
}

function Badge({ status }) {
  const paid = status === "paid";
  const reversed = status === "reversed";
  const className = paid
    ? "bg-emerald-400/12 text-emerald-300/90"
    : reversed
      ? "bg-red-400/12 text-red-300/90"
      : "bg-amber-400/12 text-amber-300/90";
  return (
    <span className={`rounded-full px-2 py-0.5 text-[9.5px] uppercase tracking-[0.12em] ${className}`}>
      {status}
    </span>
  );
}

function monthKey(value) {
  const date = new Date(value || 0);
  if (Number.isNaN(date.getTime())) return "Undated";
  return new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" }).format(
    date
  );
}

function CommissionRow({ item }) {
  const status = statusOf(item);
  const title = item.product_title || item.title || item.product_handle || "Commission";

  return (
    <div className="flex items-center gap-3 border-b border-white/8 px-1 py-3 last:border-0">
      <div className="h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/5">
        {item.image ? (
          <img src={item.image} alt={title} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-white/25">
            <ReceiptText className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="line-clamp-1 text-[12.5px] text-white/85">{title}</p>
        <p className="mt-0.5 text-[11px] text-white/35">
          {formatDate(item.created_at || item.date)}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-[13px] font-medium text-white/90">{money(item.amount || item.commission)}</p>
        <div className="mt-1">
          <Badge status={status} />
        </div>
      </div>
    </div>
  );
}

function EarningHistoryPage() {
  const commissions = useAmbassadorResource("commissions");
  const [tab, setTab] = useState("all");

  const items = listFrom(commissions.data, "commissions");

  const filtered = useMemo(() => {
    if (tab === "paid") return items.filter((item) => statusOf(item) === "paid");
    if (tab === "pending") return items.filter((item) => statusOf(item) !== "paid");
    return items;
  }, [items, tab]);

  const groups = useMemo(() => {
    const map = new Map();
    for (const item of filtered) {
      const key = monthKey(item.created_at || item.date);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(item);
    }
    return [...map.entries()];
  }, [filtered]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          to="/earnings"
          aria-label="Back to earnings"
          className="glass-btn flex h-9 w-9 items-center justify-center rounded-full"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="flex-1 text-center font-display text-[20px] tracking-[0.06em] text-white">
          Earning history
        </h1>
        <span className="h-9 w-9" />
      </div>

      <div className="flex gap-1.5">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-full border px-4 py-1.5 text-[11.5px] transition ${
              tab === item.id
                ? "border-white/20 bg-white/12 text-white"
                : "border-white/10 text-white/45 hover:text-white/80"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {commissions.error ? <ErrorNote message={commissions.error} onRetry={commissions.reload} /> : null}

      {commissions.loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2, 3].map((row) => (
            <div key={row} className="h-16 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : groups.length ? (
        <GlassCard className="px-4 py-3">
          {groups.map(([month, rows]) => (
            <div key={month} className="border-b border-white/8 py-2 last:border-0">
              <p className="label-xs">{month}</p>
              <div className="mt-1">
                {rows.map((item, index) => (
                  <CommissionRow key={item.id || `${month}-${index}`} item={item} />
                ))}
              </div>
            </div>
          ))}
        </GlassCard>
      ) : (
        <EmptyState
          icon={ReceiptText}
          title={items.length ? "Nothing in this tab" : "No commissions yet"}
          description={
            items.length
              ? "Try another tab to see the rest of your earnings."
              : "Commissions appear here as soon as an order from your link is paid."
          }
        />
      )}
    </div>
  );
}