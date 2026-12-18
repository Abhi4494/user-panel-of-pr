import { useMemo, useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, BookmarkPlus, Download, Info, Plus, Search } from "lucide-react";
import {
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@procure-resource/ui";
import type { Range, SeriesPoint } from "@/data/series";
import { formatMoney } from "@/lib/format";
import { paths } from "@/lib/paths";
import { NotSubscribedError, getExportRows, getProductTrend, getSeriesPoints, getTrendFilters, sliceRange, type ProductTrend, type TextBlock, type TrendChange, type TrendLink } from "@/services/priceTrend";
import { downloadCsv } from "@/lib/downloadCsv";
import { ChartInfoDialog } from "@/components/trends/ChartInfoDialog";
import { SERIES_COLORS, listSavedGraphs } from "@/services/savedGraphs";
import { useAsync } from "@/lib/useAsync";
import { DeltaBadge } from "@/components/common/DeltaBadge";
import { Notice } from "@/components/common/Notice";
import { PriceChart, type ChartSeries } from "@/components/common/PriceChart";
import { RangeToggle } from "@/components/common/RangeToggle";
import { SaveGraphDialog } from "@/components/trends/SaveGraphDialog";
import { AddSeriesDialog } from "@/components/trends/AddSeriesDialog";
import type { ExtraSeries } from "@/services/graphBuilder";
import { SearchProductsPanel } from "@/components/explore/SearchProductsPanel";
import { RequestProductDialog } from "@/components/account/RequestProductDialog";

/** The list plus `value` when it is not in it yet (the filters are still loading), so the select can show it. */
const withValue = (list: { value: string; label: string }[], value: string) => (!value || list.some((o) => o.value === value) ? list : [...list, { value, label: value }]);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "2026-08-01" -> "Aug 2026". */
const monthYear = (iso: string) => (iso ? `${MONTHS[Number(iso.slice(5, 7)) - 1] ?? ""} ${iso.slice(0, 4)}` : "");
/** Month before `iso`, as "Jul 26". */
const shortMonth = (iso: string, back = 0) => {
  const d = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - back);
  return `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`;
};
/** "Q3 2026" for the quarter `back` quarters before `iso`. */
const quarterOf = (iso: string, back = 0) => {
  const d = new Date(`${iso.slice(0, 7)}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() - back * 3);
  return `Q${Math.floor(d.getUTCMonth() / 3) + 1} ${d.getUTCFullYear()}`;
};
const signed = (c: TrendChange) => (c.percent === null ? "N/A" : `${c.percent > 0 ? "+" : ""}${c.percent}%`);
const toneOf = (c: TrendChange) => (c.percent === null || c.percent === 0 ? undefined : c.percent > 0 ? ("up" as const) : ("down" as const));

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-lg border border-divider bg-white p-3">
      <p className="pi-eyebrow">{label}</p>
      <p className={`mt-1 text-xl font-bold ${tone === "up" ? "text-red-500" : tone === "down" ? "text-emerald-600" : "text-ink"}`}>{value}</p>
      <p className="mt-0.5 text-[11px] text-ink-muted">{sub}</p>
    </div>
  );
}

/** "Recent Outlook: ..." -> the short heading before the colon in bold. */
function Lead({ text }: { text: string }) {
  const m = /^([^:.]{3,48}):\s+(\S[\s\S]*)$/.exec(text);
  return m ? <><strong className="font-semibold text-ink">{m[1]}:</strong> {m[2]}</> : <>{text}</>;
}

/** Paragraphs stay paragraphs. A run of short list items (company names) becomes chips; longer items a bulleted list. */
function Blocks({ blocks }: { blocks: TextBlock[] }) {
  const out: React.ReactNode[] = [];
  for (let i = 0; i < blocks.length; ) {
    const b = blocks[i]!;
    if (b.kind === "p") {
      out.push(<p key={i}><Lead text={b.text} /></p>);
      i += 1;
      continue;
    }
    const run: TextBlock[] = [];
    while (i < blocks.length && blocks[i]!.kind === "li") run.push(blocks[i++]!);
    const short = run.every((r) => r.text.length <= 60);
    out.push(
      short ? (
        <ul key={i} className="flex flex-wrap gap-2">
          {run.map((r, k) => <li key={k} className="rounded-full border border-divider bg-surface-muted px-3 py-1 text-[13px] font-medium text-ink">{r.text}</li>)}
        </ul>
      ) : (
        <ul key={i} className="space-y-3">
          {run.map((r, k) => (
            <li key={k} className="flex gap-3"><span className="mt-2.5 size-1.5 shrink-0 rounded-full bg-brand" aria-hidden /><span><Lead text={r.text} /></span></li>
          ))}
        </ul>
      ),
    );
  }
  return <>{out}</>;
}

/** A side card listing related links (news articles, production cost reports). */
function LinkSection({ title, links, empty }: { title: string; links: TrendLink[]; empty: string }) {
  return (
    <section className="pi-card p-4" aria-label={title}>
      <h2 className="text-sm font-semibold text-ink">{title}</h2>
      {links.length === 0 ? (
        <p className="mt-2 text-xs text-ink-muted">{empty}</p>
      ) : (
        <ul className="pi-scroll mt-2 max-h-[300px] divide-y divide-divider overflow-y-auto">
          {links.map((l) => (
            <li key={l.href} className="py-2.5">
              <a href={l.href} target="_blank" rel="noreferrer" className="group block">
                {l.imageUrl && <img src={l.imageUrl} alt="" loading="lazy" className="mb-2 aspect-video w-full rounded-lg object-cover" onError={(e) => { e.currentTarget.style.display = "none"; }} />}
                <span className="inline-flex items-start gap-1 text-[13px] font-medium leading-snug text-ink group-hover:text-brand-deep">{l.title} <ArrowUpRight className="mt-0.5 size-3.5 shrink-0 text-brand" aria-hidden /></span>
                {l.description && <span className="mt-1 block text-[11px] text-ink-muted">{l.description}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** The text and link tabs under the chart (`PriceTrendsOtherInfo`, related articles and cost reports). */
function ContextTabs({ trend }: { trend: ProductTrend }) {
  const { tabs } = trend;
  const list: { id: string; label: string; lines?: TextBlock[]; links?: TrendLink[] }[] = [
    { id: "drivers", label: "Drivers", lines: tabs.drivers },
    { id: "supply", label: "Supply", lines: tabs.supply },
    { id: "players", label: "Top Players", lines: tabs.players },
    { id: "apps", label: "Applications", lines: tabs.applications },
  ];
  const first = list.find((t) => (t.lines?.length ?? t.links?.length ?? 0) > 0)?.id ?? "drivers";
  return (
    <Tabs key={`${trend.slug}-${first}`} defaultValue={first}>
      <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto overflow-y-hidden rounded-none border-b border-divider bg-transparent p-0">
        {list.map((t) => (
          <TabsTrigger
            key={t.id}
            value={t.id}
            className="-mb-px h-10 shrink-0 rounded-none border-x-0 border-t-0 border-b-2 border-transparent bg-transparent px-4 text-sm font-medium text-ink-muted shadow-none data-[state=active]:border-brand data-[state=active]:bg-transparent data-[state=active]:text-brand-deep data-[state=active]:shadow-none"
          >
            {t.label}
          </TabsTrigger>
        ))}
      </TabsList>
      {list.map((t) => (
        <TabsContent key={t.id} value={t.id} className="mt-4 max-w-4xl space-y-3 text-sm leading-7 text-ink/80">
          {t.lines && <Blocks blocks={t.lines} />}
          {t.links?.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer" className="block rounded-lg border border-divider p-3 hover:border-brand/40 hover:bg-lavender/40">
              <span className="inline-flex items-center gap-1 font-semibold text-ink">{l.title} <ArrowUpRight className="size-3.5 text-brand" aria-hidden /></span>
              {l.description && <span className="mt-0.5 block text-xs text-ink-muted">{l.description}</span>}
            </a>
          ))}
          {(t.lines?.length ?? t.links?.length ?? 0) === 0 && <p>No {t.label.toLowerCase()} information is available for {trend.name} yet.</p>}
        </TabsContent>
      ))}
    </Tabs>
  );
}

/** Old links `/price-trends/<slug>` keep working: they become `/price-trends?product=<slug>`. */
export function PriceTrendsPage() {
  const { slug: legacySlug } = useParams();
  const [params, setParams] = useSearchParams();
  const slug = params.get("product") ?? legacySlug ?? "";
  if (!slug) return <ProductPicker />;
  return <ProductTrendPage key={slug} slug={slug} params={params} setParams={setParams} />;
}

/** `/price-trends` without a product: the Search Products panel, to choose one. */
function ProductPicker() {
  const navigate = useNavigate();
  return (
    <div className="w-full p-4 sm:p-6">
      <SearchProductsPanel onClose={() => navigate(paths.explore)} />
    </div>
  );
}

function ProductTrendPage({ slug, params, setParams }: { slug: string; params: URLSearchParams; setParams: ReturnType<typeof useSearchParams>[1] }) {
  const [range, setRange] = useState<Range>("3M");
  const [addOpen, setAddOpen] = useState(false);
  const [compareOpen, setCompareOpen] = useState(false);
  // Series added with "Compare material" (kept until the product changes).
  const [added, setAdded] = useState<(ExtraSeries & { points: SeriesPoint[] })[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [requestOpen, setRequestOpen] = useState(false);
  const [requestDone, setRequestDone] = useState("");

  // The URL holds the filters: /price-trends?product=<slug>&location=<code>&currency=<code>.
  const locationParam = params.get("location") ?? "";
  const currencyParam = params.get("currency") ?? "";
  const setFilter = (key: "location" | "currency", value: string) =>
    setParams((p) => { p.set(key, value); return p; }, { replace: true });

  // A saved graph (My Space > View): /price-trends?product=..&saved=<id>. Its other series are drawn on the same chart.
  const savedId = Number(params.get("saved")) || 0;
  const saved = useAsync(() => (savedId ? listSavedGraphs().then((all) => all.find((g) => g.id === savedId) ?? null) : Promise.resolve(null)), [savedId]).data;
  const detail = useAsync(() => getProductTrend(slug, { location: locationParam, currency: currencyParam, ...(savedId ? { savedGraphId: savedId } : {}) }), [slug, locationParam, currencyParam, savedId]);
  const extraDefs = useMemo(() => (saved ? saved.series.filter((x) => !x.isDefault && x.slug) : []), [saved]);
  const extraCurrency = currencyParam || saved?.currency || "usd";
  const extras = useAsync(
    () => Promise.all(extraDefs.map(async (x) => ({ key: `${x.slug}-${x.locationShortName}`, name: `${x.productName}${x.locationName ? ` (${x.locationName})` : ""}`, points: await getSeriesPoints(x.slug, x.locationShortName, extraCurrency, savedId) }))),
    [extraDefs, extraCurrency, savedId],
  ).data;
  const filters = useAsync(() => getTrendFilters(slug), [slug]).data;

  const trend = detail.data;
  const currency = trend?.currency ?? (currencyParam || "usd");
  // Like the old panel's graph: the chart always holds the whole history; the range buttons only choose how much of it
  // is in view (the slider under the chart starts there and can be dragged to see the rest).
  const firstShown = useMemo(() => (trend ? Math.max(0, trend.series.length - sliceRange(trend.series, range).length) : 0), [trend, range]);
  const notSubscribed = detail.error instanceof NotSubscribedError ? detail.error : null;

  const series: ChartSeries[] = trend
    ? [
        { key: trend.slug, name: saved ? `${trend.name} (${trend.locationName})` : trend.name, color: SERIES_COLORS[0]!, points: trend.series },
        ...[...(extras ?? []), ...added].filter((x) => x.points.length > 0).map((x, i) => ({ key: x.key, name: x.name, points: x.points, color: SERIES_COLORS[(i + 1) % SERIES_COLORS.length]! })),
      ]
    : [];

  const addSeries = async (entries: ExtraSeries[]) => {
    if (!trend) return;
    const fresh = entries.filter((e) => e.key !== `${trend.slug}-${trend.location}` && ![...(extras ?? []), ...added].some((x) => x.key === e.key));
    const loaded = await Promise.all(fresh.map(async (e) => ({ ...e, points: await getSeriesPoints(e.slug, e.locationShortName, currency, 0, trend.unitId) })));
    setAdded((cur) => [...cur, ...loaded.filter((e) => e.points.length > 0)]);
    setRange("Max");
  };

  const download = async () => {
    if (!trend || downloading) return;
    setDownloading(true);
    try {
      downloadCsv(`${trend.slug}-price-trend.csv`, await getExportRows(trend, trend.series));
    } finally {
      setDownloading(false);
    }
  };

  // The Search Products panel takes the place of the page while it is open, like on Explore Products.
  if (searchOpen) {
    return (
      <div className="w-full p-4 sm:p-6">
        <SearchProductsPanel onClose={() => setSearchOpen(false)} />
      </div>
    );
  }

  const fieldClass = "flex h-9 w-full items-center rounded-md border border-input bg-white px-3 text-sm";
  const locations = withValue(filters?.locations ?? [], trend?.location ?? locationParam);
  const currencies = withValue((filters?.currencies ?? []).map((c) => ({ value: c, label: c.toUpperCase() })), currency);

  return (
    <div className="w-full p-4 sm:p-6">
      <div className="pi-card mb-4 grid gap-3 p-3 sm:grid-cols-2 lg:grid-cols-[1.2fr_1.2fr_1fr_1fr_0.8fr_auto]">
        <div className="grid gap-1">
          <label htmlFor="f-search" className="text-[11px] font-medium text-ink-muted">Search</label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" aria-hidden />
            <input id="f-search" type="text" readOnly placeholder="Search products..." onFocus={() => setSearchOpen(true)} onClick={() => setSearchOpen(true)} className={`${fieldClass} cursor-pointer pl-9 placeholder:text-ink-muted`} />
          </div>
        </div>
        <div className="grid gap-1">
          <span className="text-[11px] font-medium text-ink-muted">Product</span>
          <div className={`${fieldClass} bg-surface-muted font-medium text-ink`} aria-label="Product">
            <span className="truncate">{trend?.name ?? notSubscribed?.target?.productName ?? "Loading..."}</span>
          </div>
        </div>
        <div className="grid gap-1">
          <label htmlFor="f-location" className="text-[11px] font-medium text-ink-muted">Location</label>
          <Select value={trend?.location ?? locationParam} onValueChange={(v) => setFilter("location", v)} disabled={locations.length === 0}>
            <SelectTrigger id="f-location" className="h-9"><SelectValue placeholder="Location" /></SelectTrigger>
            <SelectContent>
              {locations.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1">
          <span className="text-[11px] font-medium text-ink-muted">Grade / Specification</span>
          {/* Provision: the database has no grades yet (see listProductGrades), so there is nothing to choose. */}
          <div className={`${fieldClass} bg-surface-muted text-ink-muted`} aria-label="Grade, not available yet">Not specified</div>
        </div>
        <div className="grid gap-1">
          <label htmlFor="f-currency" className="text-[11px] font-medium text-ink-muted">Currency</label>
          <Select value={currency} onValueChange={(v) => setFilter("currency", v)} disabled={currencies.length === 0}>
            <SelectTrigger id="f-currency" className="h-9"><SelectValue placeholder="Currency" /></SelectTrigger>
            <SelectContent>
              {currencies.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-end">
          <Button asChild variant="outline" className="h-9 w-full border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep lg:w-auto">
            <Link to={saved ? paths.workspace : paths.explore}><ArrowLeft aria-hidden /> Back</Link>
          </Button>
        </div>
      </div>

      {requestDone && <Notice kind="success" className="mb-3">{requestDone}</Notice>}
      {notSubscribed && (
        <div className="pi-card mb-4 grid place-items-center gap-3 p-10 text-center">
          <p className="text-base font-semibold text-ink">You do not have access to {notSubscribed.target?.productName ?? "this product"}{notSubscribed.target?.locationName ? ` in ${notSubscribed.target.locationName}` : ""}.</p>
          <p className="text-sm text-ink-muted">Request a subscription and our team will get back to you.</p>
          {notSubscribed.target && <Button onClick={() => setRequestOpen(true)}>Request access</Button>}
        </div>
      )}
      {detail.error && !notSubscribed && !trend && (
        <p className="pi-card mb-4 p-4 text-sm text-red-700" role="alert">We could not load this product right now. Please try again.</p>
      )}

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <section className="pi-card p-4" aria-label="Pricing data">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-ink-muted">{trend ? `Latest price${trend.priceDate ? ` · ${monthYear(trend.priceDate)}` : ""}${trend.locationName ? ` · ${trend.locationName}` : ""}` : "Latest price"}</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
                  {trend ? formatMoney(trend.price, currency) : "—"} <span className="text-sm font-normal text-ink-muted">/{trend ? trend.unit.toLowerCase() : "metric ton"}</span>
                  {trend && trend.month.percent !== null && <DeltaBadge value={trend.month.percent} mode="price" suffix="" className="ml-2 align-middle" />}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <RangeToggle value={range} onChange={setRange} />
                <Button variant="outline" size="icon" className="size-8" aria-label="Download data" onClick={download} disabled={!trend || downloading}>
                  <Download />
                </Button>
                <Button variant="outline" size="icon" className="size-8 border-brand/40 text-brand" aria-label="Compare material" title="Compare material" onClick={() => setCompareOpen(true)} disabled={!trend}>
                  <Plus />
                </Button>
                <Button variant="outline" size="icon" className="size-8 border-brand/40 text-brand" aria-label="Add to Dashboard" title="Add to Dashboard" onClick={() => setAddOpen(true)} disabled={!trend}>
                  <BookmarkPlus />
                </Button>
                <Button variant="outline" size="icon" className="size-8" aria-label="Chart information" onClick={() => setInfoOpen(true)} disabled={!trend}>
                  <Info />
                </Button>
              </div>
            </div>

            <div className="mt-3">
              {detail.loading && !detail.data ? <Skeleton className="h-[320px]" /> : <PriceChart series={series} height={320} currency={currency} brush startIndex={firstShown} />}
            </div>
            {series.length > 1 && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Series">
                {series.map((x) => (
                  <li key={x.key} className="inline-flex items-center gap-1.5 rounded-full border border-divider px-2.5 py-1 text-xs text-ink">
                    <span className="size-2 rounded-full" style={{ background: x.color }} aria-hidden />
                    {x.name}
                    {added.some((a) => a.key === x.key) && (
                      <button type="button" aria-label={`Remove ${x.name}`} className="ml-0.5 text-ink-muted hover:text-red-600" onClick={() => setAdded((cur) => cur.filter((a) => a.key !== x.key))}>×</button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 flex items-center gap-4 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 bg-brand" aria-hidden /> Historical</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-brand" aria-hidden /> Forecast</span>
            </div>
          </section>

          {trend && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="Current price" value={formatMoney(trend.price, currency)} sub={monthYear(trend.priceDate)} />
              <Kpi label="MoM change" value={signed(trend.month)} sub={trend.priceDate ? `${shortMonth(trend.priceDate, 1)} → ${shortMonth(trend.priceDate)}` : ""} tone={toneOf(trend.month)} />
              <Kpi label="QoQ change" value={signed(trend.quarter)} sub={trend.priceDate ? `${quarterOf(trend.priceDate, 1)} → ${quarterOf(trend.priceDate)}` : ""} tone={toneOf(trend.quarter)} />
              <Kpi label="Forecasted price" value={trend.forecastedPrice === null ? "N/A" : formatMoney(trend.forecastedPrice, currency)} sub={trend.forecastDate ? monthYear(trend.forecastDate) : "No forecast"} />
            </div>
          )}

          <section className="pi-card p-4" aria-label="Market context">
            {trend ? <ContextTabs trend={trend} /> : <Skeleton className="h-32" />}
          </section>
        </div>

        <div className="space-y-4">
          {trend ? <LinkSection title="News" links={trend.tabs.news} empty={`No news is available for ${trend.name} yet.`} /> : <Skeleton className="h-40" />}
          {trend ? <LinkSection title="Production Cost Reports" links={trend.tabs.reports} empty={`No production cost reports are available for ${trend.name} yet.`} /> : <Skeleton className="h-40" />}
        </div>
      </div>

      {trend && (
        <>
          <AddSeriesDialog open={compareOpen} onOpenChange={setCompareOpen} unitId={trend.unitId} onAdd={addSeries} />
          <SaveGraphDialog
            open={addOpen}
            onOpenChange={setAddOpen}
            graphName={saved?.title ?? trend.name}
            graph={{
              unitId: trend.unitId,
              currency: trend.currency,
              series: [
                { productId: trend.id, locationId: trend.locationId, isDefault: true },
                ...extraDefs.map((x) => ({ productId: x.productId, locationId: x.locationId, isDefault: false })),
                ...added.map((x) => ({ productId: x.productId, locationId: x.locationId, isDefault: false })),
              ],
            }}
          />
        </>
      )}
      {trend && <ChartInfoDialog open={infoOpen} onOpenChange={setInfoOpen} info={trend.info} price={trend.price} unit={trend.unit} currency={currency} />}
      <RequestProductDialog
        open={requestOpen}
        onOpenChange={setRequestOpen}
        onRaised={setRequestDone}
        initialProduct={notSubscribed?.target ? { id: notSubscribed.target.productId, name: notSubscribed.target.productName } : undefined}
        initialLocation={notSubscribed?.target?.locationId ? { id: notSubscribed.target.locationId, name: notSubscribed.target.locationName ?? "" } : undefined}
      />
    </div>
  );
}
