import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import type { Product } from "@/data/products";
import { formatPrice } from "@/lib/format";
import { paths } from "@/lib/paths";
import { DeltaBadge } from "@/components/common/DeltaBadge";

// Type values follow the reference app's Explore card: tag 11/500, region 11/500, change badge 11/600 (line-height 1.5), name 14/600.
const tag = "rounded-md bg-lavender px-2 py-0.5 text-[11px] font-medium leading-tight text-brand-deep";
const delta = "ml-auto text-[11px] leading-normal";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      to={paths.product(product.slug)}
      className="pi-card group flex flex-col justify-between gap-3 p-4 transition-shadow hover:border-brand/40 hover:shadow-pop focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-ink group-hover:text-brand-deep">{product.name}</h3>
        <p className="shrink-0 text-right text-base font-bold text-ink">
          {formatPrice(product.price)} <span className="text-xs font-normal text-ink-muted">/{product.unit}</span>
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className={tag}>{product.category}</span>
        <span className="truncate text-[11px] font-medium leading-normal text-ink-muted">{product.region}</span>
        <DeltaBadge value={product.momPct} className={delta} />
      </div>
    </Link>
  );
}

/** Premium commodity: blurred placeholder with an upgrade prompt. Not interactive. */
export function LockedProductCard({ product }: { product: Product }) {
  return (
    <div className="pi-card relative overflow-hidden p-4" aria-label={`${product.name} (premium, locked)`}>
      <div className="pointer-events-none flex select-none items-start justify-between gap-3 blur-[5px]" aria-hidden>
        <h3 className="text-sm font-semibold text-ink">{product.name}</h3>
        <p className="text-base font-bold text-ink">{formatPrice(product.price)}</p>
      </div>
      <div className="pointer-events-none mt-3 flex select-none items-center gap-2 blur-[5px]" aria-hidden>
        <span className={tag}>{product.category}</span>
        <DeltaBadge value={product.momPct} className={delta} />
      </div>
      <div className="absolute inset-0 flex items-center justify-center gap-3 bg-white/55">
        <Lock className="size-5 text-brand" aria-hidden />
        <div className="leading-tight">
          <span className="mb-0.5 inline-block rounded bg-lavender px-1.5 py-px text-[9px] font-bold uppercase tracking-wider text-brand-deep">Premium</span>
          <p className="text-sm font-semibold text-ink">Upgrade to view</p>
          <p className="text-xs text-ink-muted">Available on Pro plan</p>
        </div>
      </div>
    </div>
  );
}
