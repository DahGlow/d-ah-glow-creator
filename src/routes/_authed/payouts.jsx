import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Clock, ReceiptText, Wallet } from "lucide-react";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import PayoutModal from "@/components/creator/PayoutModal";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { formatDate, listFrom, money } from "@/lib/format";

export const Route = createFileRoute("/_authed/payouts")({
  head: () => ({ meta: [{ title: "Payouts · D'Ah Glow Creator" }] }),
  component: PayoutsPage,
});

const STATUS_STYLES = {
  paid: "bg-emerald-400/12 text-emerald-300/90",
  approved: "bg-emerald-400/12 text-emerald-300/80",
  pending: "bg-amber-400/12 text-amber-200/90",
  requested: "bg-amber-400/12 text-amber-200/90",
  open: "bg-amber-400/12 text-amber-200/90",
  rejected: "bg-red-400/12 text-red-300/90",
  reversed: "bg-red-400/12 text-red-300/90",
};

const STATUS_LABELS = {
  pending: "Pending approval",
  requested: "Pending approval",
  open: "Pending approval",
  approved: "Approved",
  paid: "Paid",
  rejected: "Rejected",
  reversed: "Reversed",
};

function PayoutsPage() {
  const { session } = useCreatorSession();
  const payoutsRes = useAmbassadorResource("payouts");
  const [open, setOpen] = useState(false);

  const payouts = listFrom(payoutsRes.data, "payouts");
  const balance = payoutsRes.data?.balance || session?.balance || {};
  const settings = session?.settings || {};
  const minPayout = Number(settings.min_payout || 0);
  const available = Number(balance.available || 0);
  const pending = payouts.find((payout) =>
    ["pending", "requested", "open"].includes(String(payout.status || "").toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeading
        title="Payouts"
        description="Requests and transfers, as recorded by D'Ah Glow."
        actions={
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="gold-btn flex h-11 items-center gap-2 rounded-full px-5 text-[12.5px] font-semibold"
          >
            <Wallet className="h-4 w-4" />
            Request payout
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <div className="glass-tile rounded-2xl px-4 py-4">
          <p className="label-xs">Available</p>
          <p className="mt-2 font-display text-[24px] leading-none text-emerald-300/90">
            {money(available)}
          </p>
        </div>
        <div className="glass-tile rounded-2xl px-4 py-4">
          <p className="label-xs">Minimum payout</p>
          <p className="mt-2 font-display text-[24px] leading-none text-white">
            {minPayout ? money(minPayout) : "—"}
          </p>
        </div>
        <div className="glass-tile col-span-2 rounded-2xl px-4 py-4 sm:col-span-1">
          <p className="label-xs">Paid to date</p>
          <p className="mt-2 font-display text-[24px] leading-none text-[#ebc9a0]">
            {money(balance.paid)}
          </p>
        </div>
      </div>

      {payoutsRes.error ? <ErrorNote message={payoutsRes.error} onRetry={payoutsRes.reload} /> : null}

      {pending ? (
        <div className="glass-tile flex items-center gap-3 rounded-2xl px-4 py-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-400/12 text-amber-200/90">
            <Clock className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-[12.5px] font-medium text-white/90">
              {money(pending.amount)} · Pending approval
            </p>
            <p className="mt-0.5 text-[11.5px] leading-relaxed text-white/40">
              D&apos;Ah Glow is reviewing this request. It is marked paid after the transfer happens.
            </p>
          </div>
        </div>
      ) : null}

      <section className="space-y-3">
        <SectionHeading title="Payout history" hint="A payout is marked paid only after the transfer" />

        {payoutsRes.loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-[74px] animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : payouts.length ? (
          <div className="space-y-2.5">
            {payouts.map((payout, index) => {
              const status = String(payout.status || "pending").toLowerCase();
              return (
                <div
                  key={payout.id || `${status}-${index}`}
                  className="glass-tile flex flex-wrap items-center justify-between gap-3 rounded-2xl px-4 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-[14px] font-medium text-white/90">{money(payout.amount)}</p>
                    <p className="mt-0.5 text-[11.5px] text-white/40">
                      {payout.method || "Payout"} ·{" "}
                      {formatDate(payout.requested_at || payout.created_date || payout.paid_at)}
                    </p>
                    {payout.notes ? (
                      <p className="mt-1 line-clamp-1 text-[11px] text-white/30">{payout.notes}</p>
                    ) : null}
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] ${
                      STATUS_STYLES[status] || "bg-white/8 text-white/60"
                    }`}
                  >
                    {STATUS_LABELS[status] || status}
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            icon={ReceiptText}
            title="No payouts yet"
            description="Once your commissions clear and you request a payout, it shows up here."
          />
        )}
      </section>

      <PayoutModal
        open={open}
        onOpenChange={setOpen}
        available={available}
        minPayout={minPayout}
        onSubmitted={payoutsRes.reload}
      />
    </div>
  );
}