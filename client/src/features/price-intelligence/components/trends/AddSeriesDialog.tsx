import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Button, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, cn } from "@procure-resource/ui";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { listGraphLocations, listGraphProducts, type ExtraSeries, type GraphLocation, type GraphProduct } from "@/features/price-intelligence/services/graphBuilder";

interface AddSeriesDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Unit of the chart: only products of the same unit family are offered. */
  unitId: string;
  onAdd: (entries: ExtraSeries[]) => void;
}

const searchField = "h-9 w-full rounded-md border border-divider bg-white pl-8 pr-3 text-sm placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20 disabled:opacity-50";

/** "Compare material": choose one of your products, then one or more of its locations; each pair is drawn on the chart. */
export function AddSeriesDialog({ open, onOpenChange, unitId, onAdd }: AddSeriesDialogProps) {
  const products = useAsync(() => (open ? listGraphProducts(unitId) : Promise.resolve([] as GraphProduct[])), [open, unitId]).data;
  const [productQuery, setProductQuery] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [chosen, setChosen] = useState<GraphProduct | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const locations = useAsync(() => (chosen ? listGraphLocations(chosen.slug) : Promise.resolve([] as GraphLocation[])), [chosen?.slug]).data;

  useEffect(() => {
    if (!open) {
      setProductQuery("");
      setLocationQuery("");
      setChosen(null);
      setPicked([]);
    }
  }, [open]);
  useEffect(() => {
    setPicked([]);
    setLocationQuery("");
  }, [chosen?.slug]);

  const shownProducts = useMemo(() => (products ?? []).filter((p) => p.name.toLowerCase().includes(productQuery.trim().toLowerCase())), [products, productQuery]);
  const shownLocations = useMemo(() => (locations ?? []).filter((l) => l.label.toLowerCase().includes(locationQuery.trim().toLowerCase())), [locations, locationQuery]);

  const add = () => {
    if (!chosen) return;
    onAdd(
      (locations ?? [])
        .filter((l) => picked.includes(l.value))
        .map((l) => ({ key: `${chosen.slug}-${l.value}`, slug: chosen.slug, productId: chosen.id, locationId: l.id, locationShortName: l.value, name: `${chosen.name} (${l.label})` })),
    );
    onOpenChange(false);
  };

  const column = "flex min-h-0 flex-col rounded-xl bg-lavender/40 p-3";
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Compare material</DialogTitle>
          <DialogDescription>Choose a product and one or more locations to draw on the chart.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          <section className={column} aria-label="Products">
            <p className="pi-eyebrow mb-2">Products</p>
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input value={productQuery} onChange={(e) => setProductQuery(e.target.value)} placeholder="Search..." aria-label="Search products" className={searchField} />
            </div>
            <ul className="pi-scroll h-64 space-y-1 overflow-y-auto pr-1">
              {products === undefined ? <li className="p-2 text-xs text-ink-muted">Loading...</li> : shownProducts.length === 0 ? <li className="p-2 text-xs text-ink-muted">No subscribed products found.</li> : shownProducts.map((p) => (
                <li key={p.slug}>
                  <button type="button" onClick={() => setChosen(p)} aria-pressed={chosen?.slug === p.slug} className={cn("w-full truncate rounded-md px-2.5 py-2 text-left text-sm hover:bg-white", chosen?.slug === p.slug ? "bg-white font-semibold text-brand-deep ring-1 ring-brand/40" : "text-ink")}>
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
          </section>
          <section className={column} aria-label="Locations">
            <p className="pi-eyebrow mb-2">Location</p>
            <div className="relative mb-2">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-ink-muted" aria-hidden />
              <input value={locationQuery} onChange={(e) => setLocationQuery(e.target.value)} placeholder="Search..." aria-label="Search locations" disabled={!chosen} className={searchField} />
            </div>
            <ul className="pi-scroll h-64 space-y-1 overflow-y-auto pr-1">
              {!chosen ? <li className="p-2 text-xs text-ink-muted">Select a product first.</li> : locations === undefined ? <li className="p-2 text-xs text-ink-muted">Loading...</li> : shownLocations.length === 0 ? <li className="p-2 text-xs text-ink-muted">You have no active location for this product.</li> : shownLocations.map((l) => (
                <li key={l.value}>
                  <label className="flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-2 text-sm text-ink hover:bg-white">
                    <input type="checkbox" className="size-4 accent-[#7847DC]" checked={picked.includes(l.value)} onChange={() => setPicked((cur) => (cur.includes(l.value) ? cur.filter((v) => v !== l.value) : [...cur, l.value]))} />
                    <span className="truncate">{l.label}</span>
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={add} disabled={!chosen || picked.length === 0}>Add to chart</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
