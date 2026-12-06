import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import CreateLinkModal from "@/components/creator/CreateLinkModal";
import ErrorNote from "@/components/creator/ErrorNote";
import GetStarted from "@/components/creator/GetStarted";
import EarnMoneySection from "@/components/creator/ambassador/EarnMoneySection";
import GuidelinesSection from "@/components/creator/ambassador/GuidelinesSection";
import LinksSection from "@/components/creator/ambassador/LinksSection";
import MoneySection from "@/components/creator/ambassador/MoneySection";
import PerformanceSection from "@/components/creator/ambassador/PerformanceSection";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { useCreatorSession } from "@/lib/creatorSession";
import { listFrom } from "@/lib/format";

export const Route = createFileRoute("/_authed/")({
  head: () => ({ meta: [{ title: "Ambassador · D'Ah Glow Creator" }] }),
  component: AmbassadorPage,
});

function AmbassadorPage() {
  const { session } = useCreatorSession();
  const stats = useAmbassadorResource("stats");
  const linksRes = useAmbassadorResource("links");
  const productsRes = useAmbassadorResource("products");
  const [createOpen, setCreateOpen] = useState(false);

  const profile = session?.profile || {};
  const summary = stats.data || {};
  const balance = summary.balance || session?.balance || {};
  const commissionRate = summary.commission_rate ?? profile.commission_rate;

  const linkItems = listFrom(linksRes.data, "links");
  const productItems = listFrom(productsRes.data, "products");
  const unavailable = Boolean(stats.error);

  const reload = () => {
    linksRes.reload();
    stats.reload();
  };

  return (
    <div className="space-y-8">
      <GetStarted linkCount={linkItems.length} clickCount={Number(summary.clicks || 0)} />

      {stats.error ? <ErrorNote message={stats.error} onRetry={stats.reload} /> : null}

      <MoneySection balance={balance} unavailable={unavailable} />

      <EarnMoneySection />

      <LinksSection
        links={linkItems}
        products={productItems}
        loading={linksRes.loading}
        error={linksRes.error}
        commissionRate={commissionRate}
        onCreate={() => setCreateOpen(true)}
        onReload={reload}
      />

      <PerformanceSection links={linkItems} loading={linksRes.loading} />

      <GuidelinesSection />

      <CreateLinkModal
        open={createOpen}
        onOpenChange={setCreateOpen}
        initialUrl=""
        onCreated={reload}
      />
    </div>
  );
}