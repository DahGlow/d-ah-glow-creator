import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Wallet } from "lucide-react";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import GlassCard from "@/components/creator/GlassCard";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import PayoutModal from "@/components/creator/PayoutModal";
import StatTile from "@/components/creator/StatTile";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { money, number, percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/earnings")({
  head: () => ({ meta: [{ title: "Earnings · D'Ah Glow Creator" }] }),
  component: EarningsPage,
});

function EarningsPage() {
  const { session } = useCreatorSession();
  const stats = useAmbassadorResource("stats");
  const [payoutOpen, setPayoutOpen] = useState(false);

  const summary = stats.data || {};
  const balance = summary.balance || session?.balance || {};
  const settings = session?.settings || {};
  const commissionRate = summary.commission_rate ?? session?.profile?.commission_rate;
  const minPayout = Number(settings.min_payout || 0);
  const hasEarnings =
    Number(balance.pending || 0) + Number(balance.available || 0) + Number(balance.lifetime || 0) > 0;

  return (
    <div className="space-y-6">
      <PageHeading
        title="Earnings"
        description="Your commission balance, straight from D'Ah Glow."
        actions={
          <button
            type="button"
            onClick={() => setPayoutOpen(true)}
            className="gold-btn flex h-11 items-center gap-2 rounded-full px-5 text-[12.5px] font-semibold"
          >
            <Wallet className="h-4 w-4" />
            Request payout
          </button>
        }
      />

      {stats.error ? <ErrorNote message={stats.error} onRetry={stats.reload} /> : null}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile
          label="Available"
          value={money(balance.available)}
          hint="Ready to withdraw"
          tone="green"
        />
        <StatTile label="Pending" value={money(balance.pending)} hint="Inside the hold period" tone="amber" />
        <StatTile label="Approved" value={money(balance.approved)} hint="Cleared by D'Ah Glow" />
        <StatTile label="Paid" value={money(balance.paid)} hint="Already transferred" />
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
        <GlassCard className="p-5">
          <SectionHeading
            title="Lifetime performance"
            hint="All activity attributed to your links"
            action={
              <Link
                to="/earnings/history"
                className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
              >
                Earning history <ArrowRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="mt-4 grid grid-cols-2 gap-4">
            <div>
              <p className="label-xs">Lifetime earnings</p>
              <p className="mt-1.5 font-display text-[24px] leading-none text-[#ebc9a0]">
                {money(balance.lifetime)}
              </p>
            </div>
            <div>
              <p className="label-xs">Attributed revenue</p>
              <p className="mt-1.5 font-display text-[24px] leading-none text-white">
                {money(balance.attributed_revenue)}
              </p>
            </div>
            <div>
              <p className="label-xs">Referred orders</p>
              <p className="mt-1.5 text-[15px] text-white/80">{number(summary.orders)}</p>
            </div>
            <div>
              <p className="label-xs">Reversed</p>
              <p className="mt-1.5 text-[15px] text-white/80">{money(balance.reversed)}</p>
            </div>
          </div>

          {!hasEarnings && !stats.loading ? (
            <div className="mt-5">
              <EmptyState
                icon={Wallet}
                title="No earnings yet"
                description="Commissions appear here once an order from your link is paid and clears the hold period."
                action={
                  <Link
                    to="/links"
                    className="glass-btn flex h-10 items-center gap-2 rounded-full px-4 text-[12px]"
                  >
                    View my links <ArrowRight className="h-3 w-3" />
                  </Link>
                }
              />
            </div>
          ) : null}
        </GlassCard>

        <GlassCard className="p-5">
          <SectionHeading title="How payouts work" hint="Set by D'Ah Glow" />
          <div className="mt-4 space-y-3 text-[12.5px]">
            <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
              <span className="text-white/45">Commission rate</span>
              <span className="text-white/85">
                {commissionRate !== undefined && commissionRate !== null
                  ? percent(commissionRate)
                  : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
              <span className="text-white/45">Attribution window</span>
              <span className="text-white/85">
                {settings.attribution_days ? `${settings.attribution_days} days` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between border-b border-white/8 pb-2.5">
              <span className="text-white/45">Hold period</span>
              <span className="text-white/85">
                {settings.hold_days ? `${settings.hold_days} days` : "—"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white/45">Minimum payout</span>
              <span className="text-white/85">{minPayout ? money(minPayout) : "—"}</span>
            </div>
          </div>

          <Link
            to="/payouts"
            className="glass-btn mt-5 flex h-11 items-center justify-center gap-2 rounded-2xl text-[12.5px]"
          >
            Payout history <ArrowRight className="h-3 w-3" />
          </Link>
        </GlassCard>
      </div>

      <PayoutModal
        open={payoutOpen}
        onOpenChange={setPayoutOpen}
        available={Number(balance.available || 0)}
        minPayout={minPayout}
        onSubmitted={stats.reload}
      />
    </div>
  );
}