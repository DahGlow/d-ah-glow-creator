import { Package, Plus } from "lucide-react";
import { Image } from "@/components/ui/image";
import { money, percent } from "@/lib/format";

export default function ProductCard({ product, onSelect }) {
  const title = product.title || product.handle || "Product";
  const soldOut = product.available === false || product.availability === "unavailable";

  return (
    <div className="group w-[168px] shrink-0 sm:w-[196px]">
      <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5">
        <div className="aspect-[3/4] w-full">
          {product.image ? (
            <Image
              src={product.image}
              alt={title}
              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-white/20">
              <Package className="h-5 w-5" />
            </div>
          )}
        </div>
        {product.commission_rate !== undefined && product.commission_rate !== null ? (
          <span className="absolute left-2 top-2 rounded-full bg-black/55 px-2 py-0.5 text-[10px] tracking-wide text-[#ebc9a0] backdrop-blur">
            {percent(product.commission_rate)}
          </span>
        ) : null}
        {soldOut ? (
          <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-amber-200/90">
            Unavailable
          </span>
        ) : null}
      </div>

      <p className="mt-2.5 line-clamp-2 min-h-[32px] text-[12.5px] leading-snug text-white/85">{title}</p>
      <div className="mt-1.5 flex items-center justify-between gap-2">
        <span className="text-[11.5px] text-white/45">{money(product.price, product.currency)}</span>
        <button
          type="button"
          onClick={() => onSelect?.(product)}
          className="glass-btn flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px]"
        >
          <Plus className="h-3 w-3" />
          Link
        </button>
      </div>
    </div>
  );
}