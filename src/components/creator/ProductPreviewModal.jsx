import { useState } from "react";
import { Check, Copy, ExternalLink, Loader2, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";
import { copyText, money, percent, productUrlFromHandle, shareUrl } from "@/lib/format";
import { markStarted } from "@/lib/getStarted";

/**
 * Product preview for socials: shows the piece, then lets the creator copy the
 * referral link in one tap, creating it first when it does not exist yet.
 */
export default function ProductPreviewModal({ product, link, commissionRate, onClose, onLinked }) {
  const [created, setCreated] = useState(null);
  const [creating, setCreating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  const title = created?.product_title || product.title || product.handle || "Product";
  const image = created?.product_image || product.image || null;
  const price = created?.product_price ?? product.price;
  const url = link?.referral_url || created?.referral_link || "";

  const copy = async () => {
    const ok = await copyText(url);
    if (ok) {
      setCopied(true);
      markStarted("shared");
      toast.success("Referral link copied");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("We could not copy the link.");
    }
  };

  const share = async () => {
    const outcome = await shareUrl(url, title);
    if (outcome === "copied") {
      markStarted("shared");
      toast.success("Link copied, ready to share");
    }
    if (outcome === "failed") toast.error("We could not share the link.");
  };

  const create = async () => {
    if (creating) return;
    setCreating(true);
    setError("");

    const response = await ambassador.action("create_link", {
      product_url: productUrlFromHandle(product.handle || ""),
    });
    setCreating(false);

    if (!response.ok || response.data?.success === false) {
      setError(friendlyMessage(response.data));
      return;
    }

    setCreated(response.data || null);
    markStarted("shared");
    toast.success("Your referral link is ready");
    onLinked?.();
  };

  return (
    <Dialog open onOpenChange={(open) => (!open ? onClose() : null)}>
      <DialogContent className="max-w-md overflow-hidden rounded-2xl border-white/12 bg-[#0b0b10]/95 p-0 text-white backdrop-blur-2xl">
        <div className="relative h-[240px] w-full bg-white/5">
          {image ? (
            <Image src={image} alt={title} className="h-full w-full object-cover" />
          ) : null}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b0b10] to-transparent" />
        </div>

        <div className="px-5 pb-5">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-[20px] leading-tight text-white">
              {title}
            </DialogTitle>
            <DialogDescription className="text-[11.5px] text-white/40">
              {[price !== undefined ? money(price) : null, product.handle ? `/${product.handle}` : null]
                .filter(Boolean)
                .join(" · ")}
            </DialogDescription>
          </DialogHeader>

          {commissionRate !== undefined && commissionRate !== null ? (
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-emerald-300/90">
              <Sparkles className="h-3 w-3" />
              {percent(commissionRate)} commission
            </p>
          ) : null}

          {url ? (
            <p className="mt-3 truncate rounded-xl bg-white/5 px-3 py-2 font-mono text-[10.5px] text-white/45">
              {url}
            </p>
          ) : null}

          {error ? <p className="mt-3 text-[11.5px] leading-relaxed text-red-300/90">{error}</p> : null}

          <div className="mt-4 space-y-2">
            {url ? (
              <>
                <button
                  type="button"
                  onClick={copy}
                  className="gold-btn flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[12.5px] font-semibold"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? "Copied" : "Copy my referral link"}
                </button>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={share}
                    className="glass-btn flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-[12px]"
                  >
                    <Share2 className="h-3.5 w-3.5" />
                    Share
                  </button>
                  <a
                    href={url}
                    target="_blank"
                    rel="noreferrer"
                    className="glass-btn flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl text-[12px]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Preview
                  </a>
                </div>
              </>
            ) : (
              <button
                type="button"
                onClick={create}
                disabled={creating}
                className="gold-btn flex h-11 w-full items-center justify-center gap-2 rounded-xl text-[12.5px] font-semibold"
              >
                {creating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
                {creating ? "Creating your link..." : "Create my referral link"}
              </button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}