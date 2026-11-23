import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Link2, Package, Sparkles, UserRound, Wallet } from "lucide-react";
import CreateLinkModal from "@/components/creator/CreateLinkModal";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import GlassCard from "@/components/creator/GlassCard";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import LinkCard from "@/components/creator/LinkCard";
import ProductCard from "@/components/creator/ProductCard";
import StatTile from "@/components/creator/StatTile";
import GetStarted from "@/components/creator/GetStarted";
import ProductPreviewModal from "@/components/creator/ProductPreviewModal";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { listFrom, money, number, percent } from "@/lib/format";
import { INSPIRATION_TOPICS } from "@/lib/inspiration";

const FEATURED_TOPICS = INSPIRATION_TOPICS.slice(0, 4);

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Overview · D'Ah Glow Creator" }] }),
  component: OverviewPage,
});

function QuickAction({ to, onClick, icon: Icon, label }) {
  const className =
    "glass-btn flex items-center gap-2.5 rounded-2xl px-3.5 py-3 text-left text-[12.5px] text-white/80";
  if (to) {
    return (
      <Link to={to} className={className}>
        <Icon className="h-4 w-4 text-[#ebc9a0]" />
        {label}
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} className={className}>
      <Icon className="h-4 w-4 text-[#ebc9a0]" />
      {label}
    </button>
  );
}

function OverviewPage() {
  const { session } = useCreatorSession();
  const stats = useAmbassadorResource("stats");
  const linksRes = useAmbassadorResource("links");
  const productsRes = useAmbassadorResource("products");

  const [createOpen, setCreateOpen] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [preview, setPreview] = useState(null);

  const profile = session?.profile || {};
  const summary = stats.data || {};
  const balance = summary.balance || session?.balance || {};
  const commissionRate = summary.commission_rate ?? profile.commission_rate;

  const linkItems = listFrom(linksRes.data, "links");
  const productItems = listFrom(productsRes.data, "products");
  const firstName = (profile.display_name || profile.username || "creator").split(" ")[0];
  const linkCount = typeof summary.links === "number" ? summary.links : linkItems.length;
  const unavailable = Boolean(stats.error);

  const topLinks = useMemo(
    () => [...linkItems].sort((a, b) => (b.clicks || 0) - (a.clicks || 0)).slice(0, 4),
    [linkItems]
  );
  const maxClicks = Math.max(1, ...topLinks.map((link) => link.clicks || 0));

  const openCreate = (url = "") => {
    setPrefill(url);
    setCreateOpen(true);
  };

  const imageFor = (handle) =>
    productItems.find((product) => product.handle === handle)?.image || null;

  return (
    <div className="space-y-6">
      <PageHeading
        title={`Welcome back, ${firstName}!`}
        description={[
          profile.username ? `@${profile.username}` : session?.email,
          commissionRate !== undefined && commissionRate !== null
            ? `${percent(commissionRate)} commission`
            : null,
        ]
          .filter(Boolean)
          .join(" · ")}
        actions={
          <button
            type="button"
            onClick={() => openCreate()}
            className="gold-btn flex h-11 items-center gap-2 rounded-full px-5 text-[12.5px] font-semibold"
          >
            <Sparkles className="h-4 w-4" />
            Create link
          </button>
        }
      />

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <QuickAction onClick={() => openCreate()} icon={Sparkles} label="Create link" />
        <QuickAction to="/links" icon={Link2} label="My links" />
        <QuickAction to="/earnings" icon={Wallet} label="Earnings" />
        <QuickAction to="/profile" icon={UserRound} label="Profile" />
      </div>

      <GetStarted
        linkCount={linkItems.length}
        clickCount={Number(summary.clicks || 0)}
      />

      {stats.error ? <ErrorNote message={stats.error} onRetry={stats.reload} /> : null}

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <StatTile
          label="Referral clicks"
          value={stats.loading || unavailable ? "—" : number(summary.clicks)}
          hint="Tracked on D'Ah Glow"
          tone="gold"
        />
        <StatTile
          label="Links created"
          value={stats.loading || unavailable ? "—" : number(linkCount)}
          hint="Live referral links"
        />
        <StatTile
          label="Referred orders"
          value={stats.loading || unavailable ? "—" : number(summary.orders)}
          hint="Paid and attributed"
        />
        <StatTile
          label="Attributed revenue"
          value={unavailable ? "—" : money(balance.attributed_revenue)}
          hint="Sales from your links"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-[1.1fr_0.9fr]">
        <GlassCard className="p-5">
          <SectionHeading
            title="Your wallet"
            hint="Balances from D'Ah Glow commissions"
            action={
              <Link
                to="/earnings/history"
                className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
              >
                See all <ArrowRight className="h-3 w-3" />
              </Link>
            }
          />
          <div className="mt-4 grid grid-cols-3 gap-3">
            <div>
              <p className="label-xs">Available</p>
              <p className="mt-1.5 font-display text-[23px] leading-none text-emerald-300/90">
                {unavailable ? "—" : money(balance.available)}
              </p>
            </div>
            <div>
              <p className="label-xs">Pending</p>
              <p className="mt-1.5 font-display text-[23px] leading-none text-amber-300/90">
                {unavailable ? "—" : money(balance.pending)}
              </p>
            </div>
            <div>
              <p className="label-xs">Lifetime</p>
              <p className="mt-1.5 font-display text-[23px] leading-none text-white">
                {unavailable ? "—" : money(balance.lifetime)}
              </p>
            </div>
          </div>
          <Link
            to="/payouts"
            className="glass-btn mt-5 flex h-11 items-center justify-center gap-2 rounded-2xl text-[12.5px]"
          >
            <Wallet className="h-3.5 w-3.5" />
            Request a payout
          </Link>
        </GlassCard>

        <GlassCard className="p-5">
          <SectionHeading title="Top performing links" hint="Ranked by tracked clicks" />
          <div className="mt-4 space-y-3">
            {linksRes.loading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((row) => (
                  <div key={row} className="h-9 animate-pulse rounded-xl bg-white/5" />
                ))}
              </div>
            ) : topLinks.length ? (
              topLinks.map((link) => (
                <div key={link.product_handle || link.referral_url}>
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="truncate text-white/70">
                      {link.product_title || link.product_handle}
                    </span>
                    <span className="shrink-0 text-white/45">{number(link.clicks)} clicks</span>
                  </div>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/8">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#f4dcbc] to-[#c9a074]"
                      style={{ width: `${Math.max(6, ((link.clicks || 0) / maxClicks) * 100)}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <EmptyState
                icon={Link2}
                title="No clicks yet"
                description="Your first referral link will start collecting clicks here."
              />
            )}
          </div>
        </GlassCard>
      </div>

      <section className="space-y-3">
        <SectionHeading
          title="Top trending"
          hint="Products you can promote right now"
          action={
            <Link
              to="/links"
              className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        {productsRes.loading ? (
          <div className="flex gap-3 overflow-hidden">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-[248px] w-[168px] shrink-0 animate-pulse rounded-2xl bg-white/5 sm:w-[196px]" />
            ))}
          </div>
        ) : productItems.length ? (
          <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 no-scrollbar sm:mx-0 sm:px-0">
            {productItems.slice(0, 10).map((product) => (
              <ProductCard
                key={product.handle || product.title}
                product={product}
                onSelect={(item) => setPreview(item)}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Package}
            title="No products enabled yet"
            description="Your manager hasn't enabled any products for ambassador links. Check back soon."
          />
        )}
      </section>

      <section className="space-y-3">
        <SectionHeading
          title="Top creator strategies"
          hint="Formats that convert, with hooks you can copy"
          action={
            <Link
              to="/inspiration"
              className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        <div className="grid gap-2.5 sm:grid-cols-2">
          {FEATURED_TOPICS.map((topic) => (
            <Link
              key={topic.slug}
              to="/inspiration/$topic"
              params={{ topic: topic.slug }}
              className="glass-tile group rounded-2xl p-4 transition hover:border-white/20"
            >
              <p className="flex items-center justify-between text-[13px] text-white/90">
                {topic.label}
                <ArrowRight className="h-3.5 w-3.5 text-white/30 transition group-hover:text-[#ebc9a0]" />
              </p>
              <p className="mt-1.5 line-clamp-2 text-[11.5px] leading-relaxed text-white/40">
                {topic.description}
              </p>
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <SectionHeading
          title="Recent links"
          hint="Your latest commission-ready links"
          action={
            <Link
              to="/links"
              className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />
        {linkItems.length ? (
          <div className="space-y-2.5">
            {linkItems.slice(0, 3).map((link) => (
              <LinkCard
                key={link.product_handle || link.referral_url}
                link={link}
                image={imageFor(link.product_handle)}
                commissionRate={commissionRate}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Link2}
            title="No referral links yet"
            description="Paste a D'Ah Glow product link and we'll create your commission-ready referral link."
            action={
              <button
                type="button"
                onClick={() => openCreate()}
                className="gold-btn flex h-11 items-center gap-2 rounded-full px-5 text-[12.5px] font-semibold"
              >
                <Sparkles className="h-4 w-4" />
                Create your first link
              </button>
            }
          />
        )}
      </section>

      {preview ? (
        <ProductPreviewModal
          key={preview.handle || preview.title}
          product={preview}
          link={linkItems.find((item) => item.product_handle === preview.handle) || null}
          commissionRate={commissionRate}
          onClose={() => setPreview(null)}
          onLinked={() => {
            linksRes.reload();
            stats.reload();
          }}
        />
      ) : null}

      <CreateLinkModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        initialUrl={prefill}
        onCreated={() => {
          linksRes.reload();
          stats.reload();
        }}
      />
    </div>
  );
}