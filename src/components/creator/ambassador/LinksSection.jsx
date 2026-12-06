import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Copy, Link2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import EmptyState from "@/components/creator/EmptyState";
import ErrorNote from "@/components/creator/ErrorNote";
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
import { Image } from "@/components/ui/image";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";
import { copyText, number, percent } from "@/lib/format";
import { markStarted } from "@/lib/getStarted";

export default function LinksSection({
  links = [],
  products = [],
  loading = false,
  error = null,
  commissionRate,
  onCreate,
  onReload,
}) {
  const [copiedKey, setCopiedKey] = useState("");
  const [pending, setPending] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const imageFor = (handle) => products.find((product) => product.handle === handle)?.image || null;
  const visible = links.slice(0, 5);

  const copy = async (link) => {
    const ok = await copyText(link.referral_url || "");
    if (!ok) {
      toast.error("We could not copy the link. Select it and copy manually.");
      return;
    }
    markStarted("shared");
    setCopiedKey(link.product_handle || link.referral_url || "");
    toast.success("Referral link copied");
    setTimeout(() => setCopiedKey(""), 2000);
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
    onReload?.();
  };

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-[12px] font-bold uppercase leading-snug tracking-[0.12em] text-neutral-900">
          {commissionRate !== undefined && commissionRate !== null
            ? `Earn ${percent(commissionRate)} of sales with your links`
            : "Earn on every sale with your links"}
        </h2>
        <button
          type="button"
          onClick={onCreate}
          className="flex h-9 items-center gap-1.5 rounded-full bg-neutral-900 px-4 text-[11.5px] font-semibold text-neutral-50 transition hover:bg-neutral-800"
        >
          <Plus className="h-3.5 w-3.5" />
          Create link
        </button>
      </div>

      {error ? <div className="mt-3"><ErrorNote message={error} onRetry={onReload} /></div> : null}

      <div className="mt-3 rounded-2xl border border-neutral-200 bg-white px-4">
        {loading ? (
          <div className="space-y-3 py-4">
            {[0, 1, 2].map((row) => (
              <div key={row} className="h-16 animate-pulse rounded-xl bg-neutral-100" />
            ))}
          </div>
        ) : visible.length ? (
          <ul>
            {visible.map((link) => {
              const title = link.product_title || link.product_handle || "Product";
              const key = link.product_handle || link.referral_url;
              const image = imageFor(link.product_handle);
              return (
                <li
                  key={key}
                  className="flex items-center gap-3 border-b border-neutral-200 py-3 last:border-0"
                >
                  <div className="h-16 w-12 shrink-0 overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
                    {image ? (
                      <Image src={image} alt={title} className="h-full w-full object-cover" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-neutral-300">
                        <Link2 className="h-4 w-4" />
                      </div>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-medium text-neutral-900">{title}</p>
                    <p className="mt-0.5 text-[11.5px] text-neutral-500">
                      {number(link.clicks)} {Number(link.clicks) === 1 ? "click" : "clicks"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => copy(link)}
                      className="flex items-center gap-1.5 rounded-full border border-neutral-200 px-2.5 py-1.5 text-[11px] font-medium text-neutral-700 transition hover:border-neutral-900 hover:text-neutral-900"
                    >
                      <Copy className="h-3 w-3" />
                      <span className="hidden sm:inline">
                        {copiedKey === key ? "Copied" : "Copy Link"}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPending(link)}
                      aria-label={`Delete ${title}`}
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-neutral-200 text-neutral-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="py-4">
            <EmptyState
              icon={Link2}
              title="No links yet"
              description="Pick a product, create your link and start earning on every sale."
              action={
                <button
                  type="button"
                  onClick={onCreate}
                  className="flex h-9 items-center gap-1.5 rounded-full bg-neutral-900 px-4 text-[11.5px] font-semibold text-neutral-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Create your first link
                </button>
              }
            />
          </div>
        )}
      </div>

      <Link
        to="/links"
        className="mt-3 inline-flex text-[11.5px] font-medium text-neutral-500 transition hover:text-neutral-900"
      >
        {links.length > 5 ? `View all ${links.length} links` : "Browse products & all links"} &rsaquo;
      </Link>

      <AlertDialog open={Boolean(pending)} onOpenChange={(open) => (!open ? setPending(null) : null)}>
        <AlertDialogContent className="rounded-2xl border-neutral-200 bg-white text-neutral-900">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-[18px] font-semibold text-neutral-900">
              Delete this link?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-[12.5px] leading-relaxed text-neutral-500">
              {pending?.product_title || pending?.product_handle} will stop tracking. Clicks and
              commissions already recorded stay in your earnings.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={deleting}
              className="h-10 rounded-xl border-neutral-200 text-[12px] text-neutral-700 hover:bg-neutral-50"
            >
              Keep link
            </AlertDialogCancel>
            <AlertDialogAction
              disabled={deleting}
              onClick={(event) => {
                event.preventDefault();
                confirmDelete();
              }}
              className="h-10 rounded-xl bg-red-600 text-[12px] text-neutral-50 hover:bg-red-700"
            >
              {deleting ? "Deleting..." : "Delete link"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}