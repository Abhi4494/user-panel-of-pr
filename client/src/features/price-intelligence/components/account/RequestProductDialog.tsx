import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, cn } from "@procure-resource/ui";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { inputClass } from "@/features/price-intelligence/components/common/Field";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { getLocationsToRequest, requestSubscription, searchProductsToRequest, type LocationOption, type ProductOption } from "@/features/price-intelligence/services/account";

const MIN_SEARCH = 3;
const FILTER_FROM = 8; // the location filter box appears when there are more locations than this

const option = (on: boolean) =>
  cn("flex w-full items-center rounded-lg px-3 py-2 text-left text-sm transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40", on ? "bg-brand text-white" : "text-ink hover:bg-lavender");

/**
 * "Request a product": search a product by name (3+ letters), pick it, then optionally one location. Without a
 * location the request is for the product only. `onRaised` runs after the request was saved.
 */
export function RequestProductDialog({ open, onOpenChange, onRaised, initialProduct, initialLocation }: { open: boolean; onOpenChange: (open: boolean) => void; onRaised: (message: string) => void; /** Start with this product (and location) already chosen. */ initialProduct?: ProductOption; initialLocation?: LocationOption }) {
  const [typed, setTyped] = useState("");
  const [query, setQuery] = useState("");
  const [product, setProduct] = useState<ProductOption | null>(null);
  const [location, setLocation] = useState<LocationOption | null>(null);
  const [filter, setFilter] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Ask the API a moment after the user stops typing.
  useEffect(() => {
    const timer = setTimeout(() => setQuery(typed.trim()), 300);
    return () => clearTimeout(timer);
  }, [typed]);

  // A fresh dialog every time it opens.
  useEffect(() => {
    if (!open) return;
    setTyped("");
    setQuery("");
    setProduct(initialProduct ?? null);
    setLocation(initialProduct ? (initialLocation ?? null) : null);
    setFilter("");
    setError("");
    setSending(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const products = useAsync(() => (query.length >= MIN_SEARCH ? searchProductsToRequest(query) : Promise.resolve([] as ProductOption[])), [query]);
  const productId = product?.id;
  const locations = useAsync(() => (productId ? getLocationsToRequest(productId) : Promise.resolve([] as LocationOption[])), [productId]);

  const shownLocations = (locations.data ?? []).filter((l) => l.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const tooShort = typed.trim().length > 0 && typed.trim().length < MIN_SEARCH;

  async function send() {
    if (!product) return;
    setSending(true);
    setError("");
    try {
      onRaised(await requestSubscription(product.id, location?.id));
      onOpenChange(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "We could not send your request right now. Please try again.");
      setSending(false);
    }
  }

  const hint = "px-1 py-3 text-xs text-ink-muted";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Request a product</DialogTitle>
          <DialogDescription>Search the product you need and, if you like, a location. Our team will take it from there.</DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 sm:grid-cols-2">
          <section aria-label="Product" className="min-h-[260px] rounded-xl bg-lavender p-3">
            <h3 className="pi-eyebrow mb-2">1. Product</h3>
            <label className="relative block">
              <span className="sr-only">Search product</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
              <input type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Search product (3+ letters)" className={cn(inputClass(), "pl-9")} />
            </label>
            <div className="pi-scroll mt-2 max-h-[190px] overflow-y-auto" aria-busy={products.loading}>
              {tooShort ? (
                <p className={hint}>Type at least {MIN_SEARCH} letters to search.</p>
              ) : products.error ? (
                <p role="alert" className="px-1 py-3 text-xs text-red-600">We couldn't search right now. Please try again.</p>
              ) : query.length < MIN_SEARCH && product ? (
                <>
                  <ul>
                    <li>
                      <button type="button" aria-pressed className={option(true)}>{product.name}</button>
                    </li>
                  </ul>
                  <p className={hint}>Selected product. Search above to choose a different one.</p>
                </>
              ) : query.length < MIN_SEARCH ? (
                <p className={hint}>Start typing the name of the product you need.</p>
              ) : products.loading && !products.data ? (
                <p className={hint}>Searching…</p>
              ) : (products.data ?? []).length === 0 ? (
                <p className={hint}>No products found for “{query}”.</p>
              ) : (
                <ul>
                  {(products.data ?? []).map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-pressed={product?.id === p.id} onClick={() => { setProduct(p); setLocation(null); setFilter(""); setError(""); }} className={option(product?.id === p.id)}>
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>

          <section aria-label="Location" className="min-h-[260px] rounded-xl bg-lavender p-3">
            <h3 className="pi-eyebrow mb-2">2. Location <span className="font-normal normal-case tracking-normal">(optional)</span></h3>
            {!product ? (
              <p className={hint}>Pick a product first. You can also leave the location empty.</p>
            ) : locations.error ? (
              <p role="alert" className="px-1 py-3 text-xs text-red-600">We couldn't load the locations. You can still send the request without one.</p>
            ) : locations.loading && !locations.data ? (
              <p className={hint}>Loading locations…</p>
            ) : (locations.data ?? []).length === 0 ? (
              <p className={hint}>No locations are listed for this product. The request will be for the product only.</p>
            ) : (
              <>
                {(locations.data ?? []).length > FILTER_FROM && (
                  <label className="relative mb-2 block">
                    <span className="sr-only">Filter locations</span>
                    <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
                    <input type="search" value={filter} onChange={(e) => setFilter(e.target.value)} placeholder="Filter locations" className={cn(inputClass(), "pl-9")} />
                  </label>
                )}
                <ul className="pi-scroll max-h-[190px] overflow-y-auto">
                  {shownLocations.map((l) => (
                    <li key={l.id}>
                      <button type="button" aria-pressed={location?.id === l.id} onClick={() => setLocation(location?.id === l.id ? null : l)} className={option(location?.id === l.id)}>
                        {l.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={hint}>Click the selected location again to clear it.</p>
              </>
            )}
          </section>
        </div>

        {product && (
          <p className="text-sm text-ink" aria-live="polite">
            Requesting <strong>{product.name}</strong>
            {location ? <> for <strong>{location.name}</strong></> : " (no location chosen)"}.
          </p>
        )}
        {error && <Notice kind="error">{error}</Notice>}

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={send} disabled={!product || sending} aria-busy={sending}>{sending ? "Sending…" : "Send Request"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
