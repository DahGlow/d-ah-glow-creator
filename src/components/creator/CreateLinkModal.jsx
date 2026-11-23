import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Loader2, Package, Share2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { ambassador, friendlyMessage } from "@/lib/creatorApi";
import { copyText, money, percent, shareUrl } from "@/lib/format";

const FIELD =
  "glass-field h-[50px] w-full rounded-2xl px-4 text-[13.5px]";

function EligibilityPill({ eligible, available }) {
  if (eligible === false) {
    return (
      <span className="rounded-full bg-red-400/12 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-red-300/90">
        Not eligible
      </span>
    );
  }
  if (available === false) {
    return (
      <span className="rounded-full bg-amber-400/12 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-amber-200/90">
        Out of stock
      </span>
    );
  }
  return (
    <span className="rounded-full bg-emerald-400/12 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-emerald-300/90">
      Eligible
    </span>
  );
}

export default function CreateLinkModal({ open, onOpenChange, initialUrl = "", onCreated }) {
  const [url, setUrl] = useState("");
  const [step, setStep] = useState("input");
  const [product, setProduct] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  const checkProduct = useCallback(async (target) => {
    const value = String(target || "").trim();
    if (!value) {
      setError("Paste a D'Ah Glow product link first.");
      return;
    }
    setStep("checking");
    setError("");
    setProduct(null);

    const response = await ambassador.action("product", { product_url: value });
    if (response.status === 401) {
      window.location.assign("/login");
      return;
    }
    const data = response.data || {};
    if (!response.ok || data.success === false) {
      setError(friendlyMessage(data));
      setStep("input");
      return;
    }
    setProduct(data.product || data);
    setStep("preview");
  }, []);

  useEffect(() => {
    if (!open) return;
    setUrl(initialUrl || "");
    setProduct(null);
    setResult(null);
    setError("");
    setCopied(false);
    setStep(initialUrl ? "checking" : "input");
    if (initialUrl) checkProduct(initialUrl);
  }, [open, initialUrl, checkProduct]);

  const createLink = async () => {
    if (step === "creating") return;
    setStep("creating");
    setError("");
    const response = await ambassador.action("create_link", { product_url: url.trim() });
    const data = response.data || {};
    if (!response.ok || data.success === false) {
      setError(friendlyMessage(data));
      setStep("preview");
      return;
    }
    setResult(data);
    setStep("success");
    onCreated?.(data);
  };

  const copy = async () => {
    const ok = await copyText(result?.referral_link || "");
    if (ok) {
      setCopied(true);
      toast.success("Referral link copied");
      setTimeout(() => setCopied(false), 2000);
    } else {
      toast.error("We could not copy the link.");
    }
  };

  const share = async () => {
    const outcome = await shareUrl(result?.referral_link || "", result?.product_title || "D'Ah Glow");
    if (outcome === "copied") toast.success("Link copied, ready to share");
  };

  const reset = () => {
    setUrl("");
    setProduct(null);
    setResult(null);
    setError("");
    setCopied(false);
    setStep("input");
  };

  const eligible = product?.eligible !== false;
  const available = product?.available !== false && product?.availability !== "unavailable";
  const busy = step === "checking" || step === "creating";

  return (
    <Dialog open={open} onOpenChange={(next) => (busy ? null : onOpenChange(next))}>
      <DialogContent className="max-w-[540px] border-0 bg-transparent p-0 shadow-none">
        <div className="glass max-h-[88vh] overflow-y-auto rounded-[28px] p-6 sm:p-7">
          <DialogHeader className="text-left">
            <DialogTitle className="font-display text-[26px] font-normal leading-tight text-white">
              {step === "success" ? "Your link is ready" : "Create your referral link"}
            </DialogTitle>
            <DialogDescription className="text-[12.5px] leading-relaxed text-white/50">
              {step === "success"
                ? "Share it anywhere. Every click and sale is tracked by D'Ah Glow."
                : "Paste a D'Ah Glow product URL to check whether it can be promoted."}
            </DialogDescription>
          </DialogHeader>

          {(step === "input" || step === "checking") && (
            <div className="mt-5">
              <label htmlFor="product-url" className="label-xs block">
                Product URL
              </label>
              <input
                id="product-url"
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  setError("");
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !busy) {
                    event.preventDefault();
                    checkProduct(url);
                  }
                }}
                placeholder="https://fr.dahglow.com/products/..."
                disabled={busy}
                spellCheck={false}
                className={`${FIELD} mt-2 font-mono text-[12px]`}
              />

              {error ? (
                <p className="mt-3 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>
              ) : (
                <p className="mt-3 text-[11.5px] leading-relaxed text-white/35">
                  Copy the link from any D&apos;Ah Glow product page. We check eligibility with the live
                  catalog before creating anything.
                </p>
              )}

              <button
                type="button"
                onClick={() => checkProduct(url)}
                disabled={busy}
                className="solid-btn mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-[13.5px] font-semibold"
              >
                {step === "checking" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin-slow" />
                    Checking product eligibility
                  </>
                ) : (
                  "Check product"
                )}
              </button>
            </div>
          )}

          {step === "preview" && product && (
            <div className="mt-5">
              <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <div className="h-[92px] w-[74px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5">
                  {product.image ? (
                    <Image
                      src={product.image}
                      alt={product.title || "Product"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/25">
                      <Package className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[13.5px] font-medium leading-snug text-white/90">
                    {product.title || product.handle}
                  </p>
                  <p className="mt-1 text-[12px] text-white/50">
                    {money(product.price, product.currency)}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <EligibilityPill eligible={product.eligible} available={available} />
                    {product.commission_rate !== undefined && product.commission_rate !== null ? (
                      <span className="rounded-full bg-white/8 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-white/60">
                        {percent(product.commission_rate)} commission
                      </span>
                    ) : null}
                  </div>
                </div>
              </div>

              {error ? (
                <p className="mt-3 text-[12.5px] leading-relaxed text-red-300/90">{error}</p>
              ) : null}

              {eligible ? (
                <button
                  type="button"
                  onClick={createLink}
                  className="gold-btn mt-5 flex h-[50px] w-full items-center justify-center gap-2 rounded-2xl text-[13.5px] font-semibold"
                >
                  <Sparkles className="h-4 w-4" />
                  Create my link
                </button>
              ) : (
                <div className="mt-5 rounded-2xl border border-red-300/20 bg-red-400/8 px-4 py-3 text-[12.5px] leading-relaxed text-red-200/85">
                  This product is not eligible for ambassador links right now.
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  setStep("input");
                  setProduct(null);
                  setError("");
                }}
                className="mt-3 w-full rounded-xl py-2 text-[12px] text-white/45 transition hover:text-white/75"
              >
                Check a different product
              </button>
            </div>
          )}

          {step === "creating" && (
            <div className="mt-8 flex flex-col items-center gap-3 pb-4">
              <Loader2 className="h-7 w-7 animate-spin-slow text-[#ebc9a0]" />
              <p className="text-[12.5px] text-white/55">Creating your referral link…</p>
            </div>
          )}

          {step === "success" && result && (
            <div className="mt-5">
              <div className="flex gap-3.5 rounded-2xl border border-white/10 bg-white/[0.04] p-3">
                <div className="h-[92px] w-[74px] shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/5">
                  {result.product_image ? (
                    <Image
                      src={result.product_image}
                      alt={result.product_title || "Product"}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-white/25">
                      <Package className="h-4 w-4" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-[13.5px] font-medium leading-snug text-white/90">
                    {result.product_title || product?.title}
                  </p>
                  <p className="mt-1 text-[12px] text-white/50">
                    {money(result.product_price ?? product?.price, result.currency || product?.currency)}
                  </p>
                  {result.commission_rate !== undefined && result.commission_rate !== null ? (
                    <span className="mt-2 inline-block rounded-full bg-white/8 px-2.5 py-1 text-[10.5px] uppercase tracking-[0.12em] text-white/60">
                      {percent(result.commission_rate)} commission
                    </span>
                  ) : null}
                </div>
              </div>

              <p className="label-xs mt-4">Your referral link</p>
              <div className="mt-2 flex items-center gap-2 rounded-2xl border border-[#ebc9a0]/25 bg-[#ebc9a0]/8 px-3.5 py-3">
                <span className="min-w-0 flex-1 truncate font-mono text-[11.5px] text-[#f2ddc2]">
                  {result.referral_link}
                </span>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={copy}
                  className="gold-btn flex h-[48px] items-center justify-center gap-2 rounded-2xl text-[13px] font-semibold"
                >
                  {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  {copied ? "Copied" : "Copy link"}
                </button>
                <button
                  type="button"
                  onClick={share}
                  className="glass-btn flex h-[48px] items-center justify-center gap-2 rounded-2xl text-[13px]"
                >
                  <Share2 className="h-4 w-4" />
                  Share
                </button>
              </div>

              <button
                type="button"
                onClick={reset}
                className="mt-3 w-full rounded-xl py-2 text-[12px] text-white/45 transition hover:text-white/75"
              >
                Create another link
              </button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}