import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { Bookmark, Download, GitCompareArrows, Plus, SlidersHorizontal, X } from "lucide-react";
import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue, Skeleton } from "@procure-resource/ui";
import type { Range } from "@/features/price-intelligence/data/series";
import { downloadCsv } from "@/features/price-intelligence/lib/downloadCsv";
import { formatMoney, formatPct } from "@/features/price-intelligence/lib/format";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { getProductTrend, getTrendFilters, sliceRange, type ProductTrend } from "@/features/price-intelligence/services/priceTrend";
import { SERIES_COLORS, deleteSavedGraph, listSavedGraphs } from "@/features/price-intelligence/services/savedGraphs";
import { saveGraph } from "@/features/price-intelligence/services/graphBuilder";
import { MAX_COMPARE, SearchProductsPanel, type PanelSelection } from "@/features/price-intelligence/components/explore/SearchProductsPanel";
import { SaveComparisonDialog } from "@/features/price-intelligence/components/trends/SaveComparisonDialog";
import { PriceChart, type ChartSeries } from "@/features/price-intelligence/components/common/PriceChart";
import { RangeToggle } from "@/features/price-intelligence/components/common/RangeToggle";
import { Notice } from "@/features/price-intelligence/components/common/Notice";

const keyOf = (s: PanelSelection) => `${s.slug}|${s.location}|${s.grade ?? ""}`;
const labelOf = (s: PanelSelection) => `${s.name} · ${s.locationLabel}${s.grade ? ` · ${s.grade}` : ""}`;
const num = (v: string) => (Number.isFinite(Number(v)) && v.trim() !== "" ? Number(v) : 0);

interface Loaded {
  sel: PanelSelection;
  trend: ProductTrend | null;
}

const input = "h-8 w-24 rounded-md border border-divider bg-white px-2 text-right text-sm text-ink focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20";

/** What-if simulator: a volume and an assumed % price move per product, projected into a basket cost. */
function WhatIf({ rows, currency }: { rows: { key: string; label: string; price: number }[]; currency: string }) {
  const [volume, setVolume] = useState<Record<string, string>>({});
  const [change, setChange] = useState<Record<string, string>>({});
  const [globalVolume, setGlobalVolume] = useState("");
  const [globalChange, setGlobalChange] = useState("");

  const apply = () => {
    const all = (v: string) => Object.fromEntries(rows.map((r) => [r.key, v]));
    if (globalVolume.trim() !== "") setVolume(all(globalVolume));
    if (globalChange.trim() !== "") setChange(all(globalChange));
  };
  const lines = rows.map((r) => {
    const v = num(volume[r.key] ?? "");
    const projected = r.price * (1 + num(change[r.key] ?? "") / 100);
    return { ...r, projected, current: r.price * v, next: projected * v, delta: (projected - r.price) * v };
  });
  const totals = lines.reduce((t, l) => ({ current: t.current + l.current, next: t.next + l.next, delta: t.delta + l.delta }), { current: 0, next: 0, delta: 0 });
  const signedMoney = (v: number) => `${v > 0 ? "+" : v < 0 ? "-" : ""}${formatMoney(Math.abs(v), currency)}`;
  const deltaTone = (v: number) => (v > 0 ? "bg-error-subtle text-red-600" : v < 0 ? "bg-success-subtle text-emerald-700" : "bg-surface-muted text-ink-muted");
  const th = "px-3 py-2 text-right pi-eyebrow";

  return (
    <section className="pi-card overflow-hidden" aria-label="What-if simulator">
      <header className="flex items-center gap-3 bg-linear-to-r/srgb from-brand to-header-mid px-4 py-3 text-white">
        <SlidersHorizontal className="size-5" aria-hidden />
        <div>
          <h2 className="text-sm font-bold">What-if simulator</h2>
          <p className="text-xs text-white/80">Project a basket cost from volume and an assumed price move.</p>
        </div>
      </header>
      <div className="flex flex-wrap items-end justify-end gap-3 px-4 pt-4">
        <label className="grid gap-1 text-[11px] font-medium text-ink-muted">
          Global volume
          <input type="number" min={0} value={globalVolume} onChange={(e) => setGlobalVolume(e.target.value)} placeholder="0" className={input} />
        </label>
        <label className="grid gap-1 text-[11px] font-medium text-ink-muted">
          Global % change
          <input type="number" value={globalChange} onChange={(e) => setGlobalChange(e.target.value)} placeholder="0" className={input} />
        </label>
        <Button size="sm" onClick={apply}>Apply</Button>
      </div>
      <div className="overflow-x-auto p-2">
        <table className="w-full min-w-[720px] text-sm">
          <thead>
            <tr className="border-b border-divider">
              <th scope="col" className="px-3 py-2 text-left pi-eyebrow">Product</th>
              <th scope="col" className={th}>Current price</th>
              <th scope="col" className={th}>Volume</th>
              <th scope="col" className={th}>% change</th>
              <th scope="col" className={`${th} bg-lavender/50`}>Projected price</th>
              <th scope="col" className={th}>Current cost</th>
              <th scope="col" className={`${th} bg-lavender/50`}>Projected cost</th>
              <th scope="col" className={th} aria-label="Change in cost">Δ</th>
            </tr>
          </thead>
          <tbody>
            {lines.map((l) => (
              <tr key={l.key} className="border-b border-divider">
                <td className="px-3 py-2 font-medium text-ink">{l.label}</td>
                <td className="px-3 py-2 text-right text-ink-muted">{formatMoney(l.price, currency)}</td>
                <td className="px-3 py-2 text-right"><input type="number" min={0} aria-label={`Volume for ${l.label}`} value={volume[l.key] ?? ""} onChange={(e) => setVolume((c) => ({ ...c, [l.key]: e.target.value }))} placeholder="0" className={input} /></td>
                <td className="px-3 py-2 text-right"><input type="number" aria-label={`Percent change for ${l.label}`} value={change[l.key] ?? ""} onChange={(e) => setChange((c) => ({ ...c, [l.key]: e.target.value }))} placeholder="0" className={input} /></td>
                <td className="bg-lavender/50 px-3 py-2 text-right font-semibold text-brand-deep">{formatMoney(l.projected, currency)}</td>
                <td className="px-3 py-2 text-right text-ink-muted">{formatMoney(l.current, currency)}</td>
                <td className="bg-lavender/50 px-3 py-2 text-right font-semibold text-brand-deep">{formatMoney(l.next, currency)}</td>
                <td className="px-3 py-2 text-right"><span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${deltaTone(l.delta)}`}>{signedMoney(l.delta)}</span></td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row" colSpan={5} className="px-3 py-2.5 text-left font-bold text-ink">Basket total</th>
              <td className="px-3 py-2.5 text-right font-bold text-ink">{formatMoney(totals.current, currency)}</td>
              <td className="bg-lavender/50 px-3 py-2.5 text-right font-bold text-brand-deep">{formatMoney(totals.next, currency)}</td>
              <td className="px-3 py-2.5 text-right"><span className={`inline-block rounded-md px-2 py-0.5 text-xs font-semibold ${deltaTone(totals.delta)}`}>{signedMoney(totals.delta)}</span></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}

const whole = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 0 });

/** 52-Week Range: where today's price sits between the lowest and highest actual price of the last twelve months. */
function WeekRange({ rows, currency }: { rows: { key: string; label: string; price: number; low: number; high: number }[]; currency: string }) {
  return (
    <section className="pi-card overflow-hidden" aria-label="52-Week Range">
      <header className="flex items-baseline justify-between gap-2 border-b border-divider px-4 py-3">
        <h2 className="text-sm font-bold text-ink">52-Week Range</h2>
        <span className="text-xs text-ink-muted">Low – High · {currency.toUpperCase()}</span>
      </header>
      <ul className="space-y-4 p-4">
        {rows.map((r) => {
          const span = r.high - r.low;
          const pos = span > 0 ? Math.min(100, Math.max(0, ((r.price - r.low) / span) * 100)) : 0;
          return (
            <li key={r.key}>
              <div className="flex items-baseline justify-between gap-2">
                <span className="min-w-0 text-[13px] font-semibold leading-snug text-ink">{r.label}</span>
                <span className="text-sm font-bold text-ink">{whole(r.price)}</span>
              </div>
              <div className="relative mt-2 h-2 rounded-full bg-linear-to-r/srgb from-red-500 via-amber-400 to-emerald-500" role="img" aria-label={`${r.label}: ${whole(r.price)}, low ${whole(r.low)}, high ${whole(r.high)}`}>
                <span className="absolute top-1/2 h-4 w-1.5 -translate-y-1/2 rounded-sm bg-ink ring-2 ring-white" style={{ left: `calc(${pos}% - 3px)` }} aria-hidden />
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-ink-muted"><span>Low {whole(r.low)}</span><span>High {whole(r.high)}</span></div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** Lowest and highest actual price in the 12 months up to the latest actual point; falls back to the current price. */
function yearRange(trend: ProductTrend): { low: number; high: number } {
  const actual = trend.series.filter((p) => p.historical !== undefined);
  const last = actual[actual.length - 1];
  if (!last) return { low: trend.price, high: trend.price };
  const from = new Date(last.date);
  from.setUTCFullYear(from.getUTCFullYear() - 1);
  const start = from.toISOString().slice(0, 10);
  const values = actual.filter((p) => p.date >= start).map((p) => p.historical!);
  return { low: Math.min(...values, trend.price), high: Math.max(...values, trend.price) };
}

/** Compare tab: pick products (Industry > Sub category > Product > Location > Grade), "Add product", "View result". */
export function ComparePage() {
  // "+" on a product page arrives with that product in `state.add`; the picker opens with it already in the Added list.
  const preset = (useLocation().state as { add?: PanelSelection } | null)?.add;
  // A saved My Workspace view opens here with `?saved=<id>`: its products are loaded once and the page is in "viewing workspace" mode.
  const [params, setParams] = useSearchParams();
  const savedId = Number(params.get("saved")) || 0;
  const [selections, setSelections] = useState<PanelSelection[]>(() => (preset && !savedId ? [preset] : []));
  const [picking, setPicking] = useState(!savedId);
  const [appliedId, setAppliedId] = useState(0);
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string } | null>(null);
  const [updating, setUpdating] = useState(false);
  const savedGraph = useAsync(() => (savedId ? listSavedGraphs().then((all) => all.find((g) => g.id === savedId) ?? null) : Promise.resolve(null)), [savedId]);
  const saved = savedGraph.data ?? null;
  const [range, setRange] = useState<Range>("6M");
  const [currency, setCurrency] = useState("usd");
  const [saveOpen, setSaveOpen] = useState(false);

  useEffect(() => {
    if (!saved || appliedId === saved.id) return;
    setSelections(saved.series.map((x) => ({ slug: x.slug, name: x.productName, productId: x.productId ?? 0, location: x.locationShortName || saved.locationShortName, locationLabel: x.locationName || x.locationShortName, locationId: x.locationId ?? undefined, grade: null })));
    setCurrency(saved.currency);
    setAppliedId(saved.id);
    setPicking(false);
  }, [saved, appliedId]);

  const firstSlug = selections[0]?.slug ?? "";
  const filters = useAsync(() => (firstSlug ? getTrendFilters(firstSlug) : Promise.resolve(undefined)), [firstSlug]).data;
  const currencies = useMemo(() => {
    const list = (filters?.currencies ?? []).map((c) => ({ value: c, label: c.toUpperCase() }));
    return list.some((c) => c.value === currency) ? list : [...list, { value: currency, label: currency.toUpperCase() }];
  }, [filters, currency]);

  // Series are fetched once per product/location/currency; Remove and range changes reuse them.
  const fetchKey = `${currency}#${selections.map(keyOf).join(",")}`;
  const loaded = useAsync<Loaded[]>(
    () => Promise.all(selections.map(async (sel) => ({ sel, trend: await getProductTrend(sel.slug, { location: sel.location, currency }).catch(() => null) }))),
    [fetchKey],
  );
  const items = (loaded.data ?? []).filter((l): l is Loaded & { trend: ProductTrend } => l.trend !== null);
  const failed = (loaded.data ?? []).filter((l) => l.trend === null);
  const unit = items[0]?.trend.currency ?? currency;

  const series: ChartSeries[] = items.map((l, i) => ({ key: keyOf(l.sel), name: labelOf(l.sel), color: SERIES_COLORS[i % SERIES_COLORS.length]!, points: sliceRange(l.trend.series, range) }));

  const remove = (sel: PanelSelection) => setSelections((c) => c.filter((x) => keyOf(x) !== keyOf(sel)));

  const download = () => {
    const dates = [...new Set(series.flatMap((s) => s.points.map((p) => p.date)))].sort();
    const rows: Array<Array<string | number>> = [["Date", ...series.map((s) => s.name)]];
    for (const d of dates) rows.push([d, ...series.map((s) => { const p = s.points.find((x) => x.date === d); return p?.historical ?? p?.forecast ?? ""; })]);
    downloadCsv("price-comparison.csv", rows);
  };

  const exitWorkspace = () => setParams((p) => { p.delete("saved"); return p; }, { replace: true });

  const savedPayload = () => ({
    unitId: items[0]!.trend.unitId,
    currency: items[0]!.trend.currency,
    series: items.map((l, i) => ({ productId: l.trend.id, locationId: l.trend.locationId, isDefault: i === 0 })),
  });

  /** "Update workspace": the saved view takes the products now shown (stored as a new graph with the same name, then the old one is removed). */
  const updateWorkspace = async () => {
    if (!saved || items.length === 0 || updating) return;
    setUpdating(true);
    setNotice(null);
    try {
      await saveGraph({ ...savedPayload(), title: saved.title, description: saved.description });
      await deleteSavedGraph(saved.id);
      setNotice({ kind: "success", text: `"${saved.title}" was updated.` });
      exitWorkspace();
    } catch (failure) {
      setNotice({ kind: "error", text: failure instanceof Error ? failure.message : "We could not update this workspace right now. Please try again." });
    } finally {
      setUpdating(false);
    }
  };

  if (picking) {
    return (
      <div className="w-full p-4 sm:p-6">
        <SearchProductsPanel
          onClose={() => setPicking(false)}
          compare={{
            added: selections,
            onAdd: (s) => setSelections((c) => (c.length >= MAX_COMPARE ? c : [...c, s])),
            onRemove: remove,
            onViewResult: (all) => {
              setSelections(all.slice(0, MAX_COMPARE));
              setPicking(false);
            },
          }}
        />
      </div>
    );
  }

  const selectClass = "h-10 w-44";
  return (
    <div className="w-full p-4 sm:p-6">
      {saved && (
        <div className="mb-3 flex items-center gap-2 rounded-xl border border-brand/20 bg-lavender/60 px-4 py-2 text-sm text-brand-deep">
          <Bookmark className="size-4" aria-hidden />
          <span>Viewing workspace: <strong className="font-semibold">{saved.title}</strong></span>
          <button type="button" onClick={exitWorkspace} className="ml-auto inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
            <X className="size-3.5" aria-hidden /> Exit
          </button>
        </div>
      )}
      {savedId > 0 && !saved && !savedGraph.loading && <Notice kind="error" className="mb-3">That workspace could not be found. It may have been deleted.</Notice>}
      {notice && <Notice kind={notice.kind} className="mb-3">{notice.text}</Notice>}
      <div className="pi-card mb-4 flex flex-wrap items-end gap-3 p-3">
        <Button variant="outline" onClick={() => setPicking(true)} className="h-10 border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">
          <Plus aria-hidden /> Compare product
        </Button>
        <div className="grid gap-1">
          <label htmlFor="cmp-ccy" className="text-[11px] font-medium text-ink-muted">Currency</label>
          <Select value={currency} onValueChange={setCurrency} disabled={selections.length === 0}>
            <SelectTrigger id="cmp-ccy" className={selectClass}><SelectValue placeholder="Currency" /></SelectTrigger>
            <SelectContent>
              {(currencies.length ? currencies : [{ value: "usd", label: "USD" }]).map((c) => <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          {saved && (
            <Button className="h-10" disabled={items.length === 0 || updating} onClick={updateWorkspace} aria-label={`Update "${saved.title}" with the current products`}>
              <Bookmark aria-hidden /> {updating ? "Updating..." : "Update workspace"}
            </Button>
          )}
          <Button variant="outline" className="h-10 border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep" disabled={items.length === 0} onClick={() => setSaveOpen(true)} aria-label={saved ? "Save the current products as a new My Workspace view" : "Save this comparison as a My Workspace view"}>
            {!saved && <Bookmark aria-hidden />} {saved ? "Save as new" : "Save to My Workspace"}
          </Button>
        </div>
      </div>

      {selections.length === 0 ? (
        <section className="grid place-items-center gap-3 rounded-xl border border-dashed border-strong bg-white/60 px-6 py-16 text-center">
          <GitCompareArrows className="size-9 text-ink-placeholder" aria-hidden />
          <p className="text-sm text-ink-muted">Add products to compare their price trends side by side.</p>
          <Button onClick={() => setPicking(true)}><Plus aria-hidden /> Compare product</Button>
        </section>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            {failed.length > 0 && <Notice kind="error">{`No price data could be loaded for ${failed.map((f) => labelOf(f.sel)).join(", ")}. Check that you are subscribed to that location.`}</Notice>}
            <section className="pi-card p-4" aria-label="Pricing data">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-ink">Pricing Data</h2>
                  <p className="text-xs text-ink-muted">{unit.toUpperCase()} · monthly average</p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <RangeToggle value={range} onChange={setRange} />
                  <Button variant="outline" size="icon" className="size-8" aria-label="Download data" onClick={download} disabled={series.length === 0}><Download /></Button>
                  <Button variant="outline" size="icon" className="size-8 border-brand/40 text-brand" aria-label="Compare product" title="Compare product" onClick={() => setPicking(true)}><Plus /></Button>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-3 text-xs text-ink" aria-label="Series">
                {series.map((s) => (
                  <li key={s.key} className="inline-flex items-center gap-1.5"><span className="size-2.5 rounded-full" style={{ background: s.color }} aria-hidden />{s.name}</li>
                ))}
              </ul>
              <div className="mt-3">{loaded.loading && !loaded.data ? <Skeleton className="h-[340px]" /> : <PriceChart series={series} height={340} currency={unit} />}</div>
              <div className="mt-2 flex items-center gap-4 text-[11px] text-ink-muted">
                <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 bg-brand" aria-hidden /> Historical</span>
                <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-brand" aria-hidden /> Forecast</span>
              </div>
            </section>

            {items.length > 0 && <WhatIf key={fetchKey} rows={items.map((l) => ({ key: keyOf(l.sel), label: labelOf(l.sel), price: l.trend.price }))} currency={unit} />}
          </div>

          <div className="space-y-4 xl:self-start">
          <aside className="pi-card p-4" aria-label="Comparing">
            <h2 className="text-sm font-bold text-ink">Comparing ({selections.length})</h2>
            <ul className="mt-3 divide-y divide-divider">
              {selections.map((sel, i) => {
                const t = items.find((l) => keyOf(l.sel) === keyOf(sel))?.trend;
                const mom = t?.month.percent ?? null;
                return (
                  <li key={keyOf(sel)} className="flex items-center gap-2.5 py-2.5">
                    <span className="size-2.5 shrink-0 rounded-full" style={{ background: SERIES_COLORS[i % SERIES_COLORS.length] }} aria-hidden />
                    <span className="min-w-0 flex-1 text-[13px] font-medium leading-snug text-ink">{labelOf(sel)}</span>
                    <span className="text-right">
                      <span className="block text-sm font-bold text-ink">{t ? formatMoney(t.price, unit) : loaded.loading ? "…" : "—"}</span>
                      {mom !== null && <span className={`block text-[11px] font-semibold ${mom > 0 ? "text-red-500" : mom < 0 ? "text-emerald-600" : "text-ink-muted"}`}>{formatPct(mom, 0)}</span>}
                    </span>
                    <button type="button" aria-label={`Remove ${labelOf(sel)}`} onClick={() => remove(sel)} className="grid size-6 shrink-0 place-items-center rounded-full text-red-400 hover:bg-red-50 hover:text-red-600"><X className="size-4" aria-hidden /></button>
                  </li>
                );
              })}
            </ul>
          </aside>
            {items.length > 0 && <WeekRange rows={items.map((l) => ({ key: keyOf(l.sel), label: labelOf(l.sel), price: l.trend.price, ...yearRange(l.trend) }))} currency={unit} />}
          </div>
        </div>
      )}

      {items.length > 0 && (
        <SaveComparisonDialog
          open={saveOpen}
          onOpenChange={setSaveOpen}
          defaultName={saved ? `${saved.title} (copy)`.slice(0, 200) : items.map((l) => l.sel.name).join(", ").slice(0, 200)}
          graph={savedPayload()}
        />
      )}
    </div>
  );
}
