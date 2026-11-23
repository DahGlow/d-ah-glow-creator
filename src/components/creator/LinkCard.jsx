import { useState } from "react";
import { Check, Copy, ExternalLink, Link2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Image } from "@/components/ui/image";
import { copyText, money, number, percent, shareUrl } from "@/lib/format";
import { markStarted } from "@/lib/getStarted";

function MiniStat({ label, value, tone = "" }) {
  return (
    <div>
      <p className="text-[9.5px] uppercase tracking-[0.14em] text-white/35">{label}</p>
      <p className={`mt-0.5 text-[12.5px] font-medium ${tone || "text-white/85"}`}>{value}</p>
    </div>
  );
}

export default function LinkCard({ link, image, commissionRate }) {
  const [copied, setCopied] = useState(false);
  const url = link.referral_url || "";
  const title = link.product_title || link.product_handle || "Product";

  const copy = async () => {
    const ok = await copyText(url);
    if (ok) {
      markStarted("shared");
      setCopied(true);
      toast.success("Referral link copied");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("We could not copy the link. Select it and copy manually.");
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

  return (
    <div className="glass-tile rounded-2xl p-3.5 sm:p-4">
      <div className="flex gap-3.5">
        <div className="h-[74px] w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5">
          {image ? (
            <Image src={image} alt={title} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/25">
              <Link2 className="h-4 w-4" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <p className="line-clamp-1 text-[13.5px] font-medium text-white/90">{title}</p>
          <p className="mt-0.5 truncate font-mono text-[10.5px] text-white/35">{url}</p>
          <div className="mt-2.5 grid grid-cols-4 gap-2">
            <MiniStat label="Clicks" value={number(link.clicks)} />
            <MiniStat label="Orders" value={number(link.orders)} />
            <MiniStat label="Sales" value={money(link.revenue)} />
            <MiniStat label="Earned" value={money(link.commission)} tone="text-[#ebc9a0]" />
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={copy}
          className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
        >
          {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
          {copied ? "Copied" : "Copy link"}
        </button>
        <button
          type="button"
          onClick={share}
          className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
        >
          <Share2 className="h-3 w-3" />
          Share
        </button>
        {url ? (
          <a
            href={url}
            target="_blank"
            rel="noreferrer"
            className="glass-btn flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11.5px]"
          >
            <ExternalLink className="h-3 w-3" />
            Open
          </a>
        ) : null}
        {commissionRate !== undefined && commissionRate !== null ? (
          <span className="ml-auto text-[10.5px] uppercase tracking-[0.14em] text-white/30">
            {percent(commissionRate)} commission
          </span>
        ) : null}
      </div>
    </div>
  );
}