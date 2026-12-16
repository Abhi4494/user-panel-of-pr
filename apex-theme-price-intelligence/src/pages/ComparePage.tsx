import { useMemo, useState } from "react";
import { Bookmark, GitCompareArrows, Plus, Search, X } from "lucide-react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@procure-resource/ui";
import { PRODUCTS } from "@/data/products";
import type { Range } from "@/data/series";
import { formatPrice } from "@/lib/format";
import { useAsync } from "@/lib/useAsync";
import { getComparison } from "@/services/priceIntelligence";
import { PriceChart, type ChartSeries } from "@/components/common/PriceChart";
import { RangeToggle } from "@/components/common/RangeToggle";
import { DeltaBadge } from "@/components/common/DeltaBadge";
import { Chip } from "@/components/common/Chip";
import { PageTitle } from "@/components/common/PageTitle";

const COLORS = ["#7847DC", "#00A0C7", "#00855C", "#E60066", "#D77300", "#C026D3"];
const CURRENCIES = ["USD - Dollar", "EUR - Euro", "INR - Rupee"];
const MAX_PRODUCTS = 6;

function Picker({ open, onOpenChange, initial, onApply }: { open: boolean; onOpenChange: (o: boolean) => void; initial: string[]; onApply: (slugs: string[]) => void }) {
  const [selected, setSelected] = useState<string[]>(initial);
  const [needle, setNeedle] = useState("");
  const subscribed = PRODUCTS.filter((p) => !p.locked);
  const rows = subscribed.filter((p) => p.name.toLowerCase().includes(needle.toLowerCase()));
  const chosen = subscribed.filter((p) => selected.includes(p.slug));
  const grades = [...new Set(chosen.map((p) => p.grade))];
  const regions = [...new Set(chosen.map((p) => p.region))];

  const toggle = (slug: string) =>
    setSelected((s) => (s.includes(slug) ? s.filter((x) => x !== slug) : s.length >= MAX_PRODUCTS ? s : [...s, slug]));

  const column = "min-h-[260px] rounded-xl bg-lavender p-3";

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        if (o) setSelected(initial);
        onOpenChange(o);
      }}
    >
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>Subscribed Products</DialogTitle>
          <DialogDescription>Pick up to {MAX_PRODUCTS} products to compare their price trends side by side.</DialogDescription>
        </DialogHeader>

        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
          <input
            value={needle}
            onChange={(e) => setNeedle(e.target.value)}
            placeholder="Search products"
            aria-label="Search products"
            className="h-10 w-full rounded-lg border border-divider bg-surface-muted pl-9 pr-3 text-sm focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
          />
          <span className="absolute right-3 top-1/2 -translate-y-1/2 rounded bg-lavender px-1.5 py-0.5 text-[10px] font-semibold text-brand-deep">{rows.length} matches</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <section className={column} aria-label="Products">
            <h3 className="pi-eyebrow mb-2">Products · {rows.length}</h3>
            <ul className="pi-scroll max-h-[220px] space-y-1 overflow-y-auto">
              {rows.map((p) => (
                <li key={p.slug}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-white px-2.5 py-2 text-sm text-ink shadow-card">
                    <Checkbox checked={selected.includes(p.slug)} onCheckedChange={() => toggle(p.slug)} aria-label={p.name} />
                    {p.name}
                  </label>
                </li>
              ))}
            </ul>
          </section>
          <section className={column} aria-label="Grade">
            <h3 className="pi-eyebrow mb-2">Grade · {grades.length}</h3>
            <div className="flex flex-wrap gap-1.5">{grades.length ? grades.map((g) => <Chip key={g} active>{g}</Chip>) : <p className="text-xs text-ink-muted">Select a product first.</p>}</div>
          </section>
          <section className={column} aria-label="Locations">
            <h3 className="pi-eyebrow mb-2">Locations · {regions.length}</h3>
            <div className="flex flex-wrap gap-1.5">{regions.length ? regions.map((r) => <Chip key={r} active>{r}</Chip>) : <p className="text-xs text-ink-muted">Select a product first.</p>}</div>
          </section>
        </div>

        <DialogFooter>
          <Button variant="outline" className="border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => setSelected([])}>
            Clear All
          </Button>
          <Button
            disabled={selected.length < 1}
            onClick={() => {
              onApply(selected);
              onOpenChange(false);
            }}
          >
            Compare
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function ComparePage() {
  const [slugs, setSlugs] = useState<string[]>([]);
  const [open, setOpen] = useState(false);
  const [range, setRange] = useState<Range>("1Y");
  const [currency, setCurrency] = useState(CURRENCIES[0]!);
  const [saved, setSaved] = useState(false);

  const { data, loading } = useAsync(() => (slugs.length ? getComparison(slugs, range) : Promise.resolve([])), [slugs, range]);
  const series: ChartSeries[] = useMemo(
    () => (data ?? []).map((d, i) => ({ key: d.product.slug, name: d.product.name, color: COLORS[i % COLORS.length]!, points: d.series })),
    [data],
  );

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="Compare Products" subtitle="Track up to six materials against each other" />
      <div className="pi-card mb-4 flex flex-wrap items-end gap-3 p-3">
        <Button variant="outline" onClick={() => setOpen(true)} className="border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">
          <Plus aria-hidden /> Compare product
        </Button>
        <div className="grid gap-1">
          <label htmlFor="cmp-ccy" className="text-[11px] font-medium text-ink-muted">
            Currency
          </label>
          <Select value={currency} onValueChange={setCurrency}>
            <SelectTrigger id="cmp-ccy" className="h-10 w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {CURRENCIES.map((c) => (
                <SelectItem key={c} value={c}>
                  {c}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <Button variant="outline" className="ml-auto" disabled={slugs.length < 2 || saved} onClick={() => setSaved(true)}>
          <Bookmark aria-hidden /> {saved ? "Saved to My Workspace" : "Save to My Workspace"}
        </Button>
      </div>

      {slugs.length === 0 ? (
        <section className="grid place-items-center gap-3 rounded-xl border border-dashed border-strong bg-white/60 px-6 py-16 text-center">
          <GitCompareArrows className="size-9 text-ink-placeholder" aria-hidden />
          <p className="text-sm text-ink-muted">Add products to compare their price trends side by side.</p>
          <Button onClick={() => setOpen(true)}>
            <Plus aria-hidden /> Compare product
          </Button>
        </section>
      ) : (
        <div className="space-y-4">
          <section className="pi-card p-4" aria-label="Comparison chart">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <ul className="flex flex-wrap gap-2" aria-label="Compared products">
                {series.map((s) => (
                  <li key={s.key} className="inline-flex items-center gap-1.5 rounded-full border border-divider py-1 pl-2.5 pr-1.5 text-xs text-ink">
                    <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                    {s.name}
                    <button type="button" aria-label={`Remove ${s.name}`} onClick={() => setSlugs((x) => x.filter((v) => v !== s.key))} className="grid size-4 place-items-center rounded-full text-ink-muted hover:bg-surface-muted">
                      <X className="size-3" />
                    </button>
                  </li>
                ))}
              </ul>
              <RangeToggle value={range} onChange={setRange} />
            </div>
            <div className="mt-3">{loading && !data ? <div className="h-[340px] animate-pulse rounded-lg bg-surface-muted" /> : <PriceChart series={series} height={340} />}</div>
          </section>

          <section className="pi-card overflow-x-auto" aria-label="Comparison table">
            <table className="w-full min-w-[560px] text-sm">
              <thead>
                <tr className="border-b border-divider text-left">
                  {["Product", "Location", "Grade", "Price", "MoM", "QoQ"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2.5 pi-eyebrow">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(data ?? []).map((d, i) => (
                  <tr key={d.product.slug} className="border-b border-divider last:border-0">
                    <td className="px-4 py-2.5 font-medium text-ink">
                      <span className="mr-2 inline-block size-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} aria-hidden />
                      {d.product.name}
                    </td>
                    <td className="px-4 py-2.5 text-ink-muted">{d.product.region}</td>
                    <td className="px-4 py-2.5 text-ink-muted">{d.product.grade}</td>
                    <td className="px-4 py-2.5 font-semibold text-ink">{formatPrice(d.product.price)}</td>
                    <td className="px-4 py-2.5"><DeltaBadge value={d.product.momPct} suffix="" /></td>
                    <td className="px-4 py-2.5"><DeltaBadge value={d.product.qoqPct} suffix="" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </div>
      )}

      <Picker open={open} onOpenChange={setOpen} initial={slugs} onApply={(s) => { setSlugs(s); setSaved(false); }} />
    </div>
  );
}
