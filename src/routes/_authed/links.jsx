import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Link2, Package, Search, Sparkles } from "lucide-react";
import CreateLinkModal from "@/components/creator/CreateLinkModal";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import { PageHeading, SectionHeading } from "@/components/creator/Headings";
import LinkCard from "@/components/creator/LinkCard";
import ProductCard from "@/components/creator/ProductCard";
import ProductPreviewModal from "@/components/creator/ProductPreviewModal";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { listFrom, number, percent } from "@/lib/format";

export const Route = createFileRoute("/_authed/links")({
  head: () => ({ meta: [{ title: "My links · D'Ah Glow Creator" }] }),
  component: LinksPage,
});

const FILTERS = [
  { id: "all", label: "All links" },
  { id: "orders", label: "With orders" },
  { id: "quiet", label: "No clicks yet" },
];

function LinksPage() {
  const { session } = useCreatorSession();
  const linksRes = useAmbassadorResource("links");
  const productsRes = useAmbassadorResource("products");

  const [createOpen, setCreateOpen] = useState(false);
  const [prefill, setPrefill] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [productSearch, setProductSearch] = useState("");
  const [preview, setPreview] = useState(null);

  const profile = session?.profile || {};
  const commissionRate = profile.commission_rate;
  const linkItems = listFrom(linksRes.data, "links");
  const productItems = listFrom(productsRes.data, "products");

  const visibleLinks = useMemo(() => {
    const term = search.trim().toLowerCase();
    return linkItems.filter((link) => {
      const matchesTerm =
        !term ||
        String(link.product_title || "").toLowerCase().includes(term) ||
        String(link.product_handle || "").toLowerCase().includes(term) ||
        String(link.referral_url || "").toLowerCase().includes(term);
      if (!matchesTerm) return false;
      if (filter === "orders") return (link.orders || 0) > 0;
      if (filter === "quiet") return (link.clicks || 0) === 0;
      return true;
    });
  }, [linkItems, search, filter]);

  const visibleProducts = useMemo(() => {
    const term = productSearch.trim().toLowerCase();
    if (!term) return productItems;
    return productItems.filter((product) =>
      String(product.title || product.handle || "").toLowerCase().includes(term)
    );
  }, [productItems, productSearch]);

  const imageFor = (handle) =>
    productItems.find((product) => product.handle === handle)?.image || null;

  const openCreate = (url = "") => {
    setPrefill(url);
    setCreateOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeading
        title="My links"
        description="Commission-ready links you earn from. Everything here is tracked by D'Ah Glow."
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

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.035] px-4 py-3">
        <div>
          <p className="label-xs">Your commission</p>
          <p className="mt-1 font-display text-[22px] leading-none text-[#ebc9a0]">
            {commissionRate !== undefined && commissionRate !== null ? percent(commissionRate) : "—"}
          </p>
        </div>
        <p className="max-w-xs text-[11.5px] leading-relaxed text-white/35">
          Your rate is set by D&apos;Ah Glow and applied automatically at checkout.
        </p>
      </div>

      {linksRes.error ? <ErrorNote message={linksRes.error} onRetry={linksRes.reload} /> : null}

      <section className="space-y-3">
        <SectionHeading
          title="Your ambassador links"
          hint={`${number(linkItems.length)} created`}
          action={
            <Link
              to="/links/all"
              className="flex items-center gap-1 text-[11.5px] text-white/45 transition hover:text-white"
            >
              View all <ArrowRight className="h-3 w-3" />
            </Link>
          }
        />

        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search links"
              className="glass-field h-11 w-full rounded-xl pl-10 pr-3 text-[12.5px]"
            />
          </div>
          <div className="flex gap-1.5">
            {FILTERS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`rounded-full border px-3 py-1.5 text-[11.5px] transition ${
                  filter === item.id
                    ? "border-[#ebc9a0]/40 bg-[#ebc9a0]/12 text-white"
                    : "border-white/12 text-white/50 hover:text-white/80"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {linksRes.loading ? (
          <div className="space-y-2.5">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-[118px] animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : visibleLinks.length ? (
          <div className="space-y-2.5">
            {visibleLinks.map((link) => (
              <LinkCard
                key={link.product_handle || link.referral_url}
                link={link}
                image={imageFor(link.product_handle)}
                commissionRate={commissionRate}
              />
            ))}
          </div>
        ) : linkItems.length ? (
          <EmptyState
            icon={Link2}
            title="No links match this view"
            description="Try a different search or filter."
          />
        ) : (
          <EmptyState
            icon={Link2}
            title="No referral links yet"
            description="Paste a D'Ah Glow product link to check it and create your first commission-ready link."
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

      <section className="space-y-3">
        <SectionHeading
          title="Eligible products"
          hint="Enabled by D'Ah Glow for ambassador promotion"
        />

        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-white/35" />
          <input
            value={productSearch}
            onChange={(event) => setProductSearch(event.target.value)}
            placeholder="Search the catalog"
            className="glass-field h-11 w-full rounded-xl pl-10 pr-3 text-[12.5px]"
          />
        </div>

        {productsRes.loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="h-[248px] animate-pulse rounded-2xl bg-white/5" />
            ))}
          </div>
        ) : visibleProducts.length ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visibleProducts.map((product) => (
              <div key={product.handle || product.title} className="w-full [&>div]:w-full">
                <ProductCard product={product} onSelect={(item) => setPreview(item)} />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Package}
            title={productItems.length ? "No products match that search" : "No products enabled yet"}
            description={
              productItems.length
                ? "Try a different product name."
                : "Your manager hasn't enabled any products for ambassador links yet."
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
          onLinked={() => linksRes.reload()}
        />
      ) : null}

      <CreateLinkModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        initialUrl={prefill}
        onCreated={() => linksRes.reload()}
      />
    </div>
  );
}