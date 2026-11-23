import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Check, Copy, Megaphone, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
import GlassCard from "@/components/creator/GlassCard";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import useAmbassadorResource from "@/hooks/useAmbassadorResource";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";
import { copyText, formatDate, listFrom } from "@/lib/format";

export const Route = createFileRoute("/_authed/links_/all")({
  head: () => ({ meta: [{ title: "Tracking links · D'Ah Glow Creator" }] }),
  component: TrackingLinksPage,
});

function TrackingLinksPage() {
  const linksRes = useAmbassadorResource("links");
  const productsRes = useAmbassadorResource("products");
  const [pending, setPending] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedKey, setCopiedKey] = useState("");

  const linkItems = listFrom(linksRes.data, "links");
  const productItems = listFrom(productsRes.data, "products");
  const imageFor = (handle) =>
    productItems.find((product) => product.handle === handle)?.image || null;

  const copy = async (link) => {
    const url = link.referral_url || "";
    const ok = await copyText(url);
    if (ok) {
      setCopiedKey(link.product_handle || url);
      toast.success("Referral link copied");
      setTimeout(() => setCopiedKey(""), 2000);
    } else {
      toast.error("We could not copy the link.");
    }
  };

  const confirmDelete = async () => {
    if (!pending) return;
    setDeleting(true);
    const response = await ambassador.action("delete_link", {
      link_id: pending.id || "",
      product_handle: pending.product_handle || "",
    });
    setDeleting(false);

    if (!response.ok || response.data?.success === false) {
      toast.error(friendlyMessage(response.data));
      return;
    }

    toast.success("Link deleted");
    setPending(null);
    linksRes.reload();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <Link
          to="/links"
          aria-label="Back to links"
          className="glass-btn flex h-9 w-9 items-center justify-center rounded-full"
        >
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <h1 className="flex-1 text-center font-display text-[20px] tracking-[0.06em] text-white">
          Tracking links
        </h1>
        <Link
          to="/links"
          className="gold-btn flex h-9 items-center gap-1.5 rounded-full px-3 text-[11.5px] font-semibold"
        >
          <Plus className="h-3.5 w-3.5" />
          New
        </Link>
      </div>

      {linksRes.error ? <ErrorNote message={linksRes.error} onRetry={linksRes.reload} /> : null}

      {linksRes.loading ? (
        <div className="space-y-2.5">
          {[0, 1, 2].map((row) => (
            <div key={row} className="h-20 animate-pulse rounded-xl bg-white/5" />
          ))}
        </div>
      ) : linkItems.length ? (
        <div className="space-y-2.5">
          {linkItems.map((link) => {
            const key = link.product_handle || link.referral_url;
            const image = imageFor(link.product_handle);
            return (
              <GlassCard key={key} className="p-3.5">
                <div className="flex gap-3">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/5">
                    {image ? (
                      <img src={image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-white/25">
                        <Megaphone className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-[12.5px] leading-snug text-white/85">
                      {link.product_title || link.product_handle}
                    </p>
                    <p className="mt-1 truncate font-mono text-[10px] text-white/30">
                      {link.product_path || link.referral_url}
                    </p>
                    <p className="mt-1 text-[10.5px] text-white/30">
                      Created {formatDate(link.created_at)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPending(link)}
                    className="flex items-center gap-1 text-[11px] text-white/35 transition hover:text-red-300/80"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                  <button
                    type="button"
                    onClick={() => copy(link)}
                    className="glass-btn ml-auto flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
                  >
                    {copiedKey === key ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    {copiedKey === key ? "Copied" : "Copy link"}
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={Megaphone}
          title="No tracking links yet"
          description="Create a link from a product and it will show up here."
          action={
            <Link
              to="/links"
              className="gold-btn flex h-10 items-center gap-1.5 rounded-full px-4 text-[12px] font-semibold"
            >
              <Plus className="h-3.5 w-3.5" />
              Create a link
            </Link>
          }
        />
      )}

      <AlertDialog open={Boolean(pending)} onOpenChange={(open) => (!open ? setPending(null) : null)}>
        <AlertDialogContent className="rounded-2xl border-white/12 bg-[#0b0b10]/95 text-white backdrop-blur-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display text-[20px] text-white">
              Delete this link?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[12.5px] leading-relaxed text-white/50">
              {pending?.product_title || pending?.product_handle} will stop tracking. Clicks and
              commissions already recorded stay in your earnings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="glass-btn h-10 rounded-xl border-white/15 text-[12px] text-white hover:bg-white/10"
            >
              Keep link
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
              className="h-10 rounded-xl bg-red-500/90 text-[12px] text-white hover:bg-red-500"
            >
              {deleting ? "Deleting..." : "Delete link"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}