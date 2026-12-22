import { Link } from "react-router-dom";
import { Lock } from "lucide-react";
import type { ExploreItem } from "@/features/price-intelligence/services/priceIntelligence";
import { formatPrice } from "@/features/price-intelligence/lib/format";
import { paths } from "@/features/price-intelligence/lib/paths";
import { DeltaBadge } from "@/features/price-intelligence/components/common/DeltaBadge";

// Type values follow the reference app's Explore card: tag 11/500, region 11/500, change badge 11/600 (line-height 1.5), name 14/600.
const tag = "rounded-md bg-lavender px-2 py-0.5 text-[11px] font-medium leading-tight text-brand-deep";
const delta = "ml-auto text-[11px] leading-normal";

export function ProductCard({ product }: { product: ExploreItem }) {
  return (
    <Link
      to={paths.product(product.slug)}
      className="pi-card group flex flex-col justify-between gap-3 p-4 transition-shadow hover:border-brand/40 hover:shadow-pop focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-ink group-hover:text-brand-deep">{product.name}</h3>
        <p className="shrink-0 text-right text-base font-bold text-ink">
          {product.price == null ? <span className="text-sm font-medium text-ink-muted">Price on request</span> : <>{formatPrice(product.price)} {product.unit && <span className="text-xs font-normal text-ink-muted">/{product.unit}</span>}</>}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className={tag}>{product.category}</span>
        <span className="truncate text-[11px] font-medium leading-normal text-ink-muted">{product.region}</span>
        {product.momPct != null && <DeltaBadge value={product.momPct} className={delta} />}
      </div>
    </Link>
  );
}

/** Product the user is not subscribed to: the name and category stay readable, the price is blurred. Click to request it. */
export function LockedProductCard({ product, onRequest }: { product: ExploreItem; onRequest: (product: ExploreItem) => void }) {
  return (
    <button
      type="button"
      onClick={() => onRequest(product)}
      aria-label={`${product.name}: not in your plan. Request access`}
      className="pi-card group relative flex flex-col justify-between gap-3 overflow-hidden p-4 text-left transition-shadow hover:border-brand/40 hover:shadow-pop focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-sm font-semibold leading-snug text-ink group-hover:text-brand-deep">{product.name}</h3>
        <p className="pointer-events-none shrink-0 select-none text-base font-bold text-ink blur-[5px]" aria-hidden>$0,000.00</p>
      </div>
      <div className="flex items-center gap-2">
        <span className={tag}>{product.category}</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-lavender px-2 py-0.5 text-[11px] font-semibold text-brand-deep">
          <Lock className="size-3" aria-hidden />Request access
        </span>
      </div>
    </button>
  );
}
