import { useState } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowUpRight, Download, Info, Plus, Sparkles } from "lucide-react";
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
import { PRODUCTS } from "@/data/products";
import { buildSeries, type Range } from "@/data/series";
import { NEWS_FEED } from "@/data/content";
import { formatPrice } from "@/lib/format";
import { paths } from "@/lib/paths";
import { getComparison, getProductDetail } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";
import { DeltaBadge } from "@/components/common/DeltaBadge";
import { PageTitle } from "@/components/common/PageTitle";
import { PriceChart, type ChartSeries } from "@/components/common/PriceChart";
import { RangeToggle } from "@/components/common/RangeToggle";
import { ActiveDisruptions, AnalystInsights } from "@/components/trends/InsightsPanel";
import { AddToDashboardDialog } from "@/components/trends/AddToDashboardDialog";

const COST_COLORS = ["#7847DC", "#00A0C7", "#00855C", "#E60066", "#D77300", "#C026D3"];
const COST_SLUGS = ["styrene", "polystyrene", "ethylbenzene", "benzene", "xylene", "toluene"];
const LOCATIONS = ["NW Europe", "China", "India", "USA", "SEA"];
const GRADES = ["Standard", "Industrial", "99%"];

/** The list plus `value` when it is not in it (a location or grade chosen in the Search Products panel), so the select can show it. */
const withValue = (list: string[], value: string) => (list.includes(value) ? list : [...list, value]);

function Kpi({ label, value, sub, tone }: { label: string; value: string; sub: string; tone?: "up" | "down" }) {
  return (
    <div className="rounded-lg border border-divider bg-white p-3">
      <p className="pi-eyebrow">{label}</p>
      <p className={`mt-1 text-xl font-bold ${tone === "up" ? "text-red-500" : tone === "down" ? "text-emerald-600" : "text-ink"}`}>{value}</p>
      <p className="mt-0.5 text-[11px] text-ink-muted">{sub}</p>
    </div>
  );
}

export function PriceTrendsPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  // The Search Products panel opens a product at the location and grade chosen there: /price-trends/<slug>?location=..&grade=..
  const [params] = useSearchParams();
  const [range, setRange] = useState<Range>("6M");
  // `||`, not `??`: an empty value (?location=) must fall back too, because a select item cannot have an empty value.
  const [location, setLocation] = useState(params.get("location") || "NW Europe");
  const [grade, setGrade] = useState(params.get("grade") || "Standard");
  const [costView, setCostView] = useState(false);
  const [addOpen, setAddOpen] = useState(false);

  const detail = useAsync(() => getProductDetail(slug ?? "styrene", range), [slug, range]);
  const cost = useAsync(() => (costView ? getComparison(COST_SLUGS, range) : Promise.resolve([])), [costView, range]);

  const product = detail.data?.product;
  const subscribed = PRODUCTS.filter((p) => !p.locked);

  const series: ChartSeries[] =
    costView && cost.data?.length
      ? cost.data.map((c, i) => ({ key: c.product.slug, name: c.product.name, color: COST_COLORS[i % COST_COLORS.length]!, points: c.series }))
      : detail.data
        ? [{ key: detail.data.product.slug, name: detail.data.product.name, color: "#7847DC", points: detail.data.series }]
        : [];

  // 52 week range panel (cost view): low/high per material derived from the series.
  const ranges52 = COST_SLUGS.slice(0, 4).map((s, i) => {
    const p = PRODUCTS.find((x) => x.slug === s)!;
    const vals = buildSeries(s, p.price, "1Y").map((pt) => pt.historical).filter((v): v is number => v !== undefined);
    return { name: p.name, region: p.region, low: Math.min(...vals), high: Math.max(...vals), now: p.price, color: COST_COLORS[i]! };
  });

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle
        leading={
          <Link to={paths.explore} className="inline-flex items-center gap-1 text-sm font-medium text-brand hover:underline">
            <ArrowLeft className="size-4" aria-hidden /> Back
          </Link>
        }
        title={product ? product.name : <Skeleton className="h-8 w-48" />}
        subtitle={`Spot Price · USD per ${product?.unit === "MMBtu" ? "MMBtu" : "tonne"}`}
        actions={
          <>
            <Button variant="outline" size="sm" onClick={() => navigate(paths.compare)} className="border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">
              <Plus aria-hidden /> Compare material
            </Button>
            <Button size="sm" onClick={() => setAddOpen(true)}>
              Add to Dashboard
            </Button>
            <Button asChild size="icon" className="size-9 bg-gradient-to-br from-inrity-from to-inrity-to" aria-label="Ask Inrity AI">
              <Link to={paths.inrity}>
                <Sparkles aria-hidden />
              </Link>
            </Button>
          </>
        }
      />

      <div className="pi-card mb-4 grid gap-3 p-3 sm:grid-cols-3">
        {[
          { id: "f-product", label: "Product", value: slug ?? "styrene", onChange: (v: string) => navigate(paths.product(v)), options: subscribed.map((p) => ({ v: p.slug, l: p.name })) },
          { id: "f-location", label: "Location", value: location, onChange: setLocation, options: withValue(LOCATIONS, location).map((l) => ({ v: l, l })) },
          { id: "f-grade", label: "Grade", value: grade, onChange: setGrade, options: withValue(GRADES, grade).map((g) => ({ v: g, l: g })) },
        ].map((f) => (
          <div key={f.id} className="grid gap-1">
            <label htmlFor={f.id} className="text-[11px] font-medium text-ink-muted">
              {f.label}
            </label>
            <Select value={f.value} onValueChange={f.onChange}>
              <SelectTrigger id={f.id} className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {f.options.map((o) => (
                  <SelectItem key={o.v} value={o.v}>
                    {o.l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-4">
          <section className="pi-card p-4" aria-label="Pricing data">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">+ Top gainer</span>
                  <span className="text-xs text-ink-muted">Last 24h</span>
                </div>
                <p className="mt-2 text-3xl font-bold tracking-tight text-ink">
                  {product ? formatPrice(product.price) : "—"} <span className="text-sm font-normal text-ink-muted">/metric ton</span>
                  {product && <DeltaBadge value={product.momPct} mode="price" suffix="" className="ml-2 align-middle" />}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant={costView ? "default" : "outline"} size="sm" onClick={() => setCostView((v) => !v)} aria-pressed={costView} className={costView ? "" : "border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep"}>
                  Cost Breakdown
                </Button>
                <RangeToggle value={range} onChange={setRange} />
                <Button variant="outline" size="icon" className="size-8" aria-label="Download data">
                  <Download />
                </Button>
                <Button variant="outline" size="icon" className="size-8" aria-label="Chart information">
                  <Info />
                </Button>
              </div>
            </div>

            {costView && (
              <ul className="mt-3 flex flex-wrap gap-2" aria-label="Series">
                {series.map((s) => (
                  <li key={s.key} className="inline-flex items-center gap-1.5 rounded-full border border-divider px-2.5 py-1 text-xs text-ink">
                    <span className="size-2 rounded-full" style={{ background: s.color }} aria-hidden />
                    {s.name}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-3">
              {detail.loading && !detail.data ? <Skeleton className="h-[320px]" /> : <PriceChart series={series} height={costView ? 360 : 320} />}
            </div>
            <div className="mt-2 flex items-center gap-4 text-[11px] text-ink-muted">
              <span className="inline-flex items-center gap-1.5"><span className="h-0.5 w-5 bg-brand" aria-hidden /> Historical</span>
              <span className="inline-flex items-center gap-1.5"><span className="w-5 border-t-2 border-dashed border-brand" aria-hidden /> Forecast</span>
            </div>
          </section>

          {!costView && product && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Kpi label="Current price" value={formatPrice(product.price)} sub="Aug 2026" />
              <Kpi label="MoM change" value={`${product.momPct > 0 ? "+" : ""}${product.momPct}%`} sub="Jul 26 → Aug 26" tone={product.momPct > 0 ? "up" : "down"} />
              <Kpi label="QoQ change" value={`${product.qoqPct > 0 ? "+" : ""}${product.qoqPct}%`} sub="Q2 2026 → Q3 2026" tone={product.qoqPct > 0 ? "up" : "down"} />
              <Kpi label="Forecasted price" value={formatPrice(detail.data?.forecastedPrice ?? product.price)} sub="Dec 2026" />
            </div>
          )}

          {costView ? (
            <section className="pi-card p-4" aria-labelledby="w52">
              <h2 id="w52" className="text-sm font-semibold text-ink">
                52 Week Range
              </h2>
              <ul className="mt-3 grid gap-4 sm:grid-cols-2">
                {ranges52.map((r) => {
                  const pos = ((r.now - r.low) / (r.high - r.low || 1)) * 100;
                  return (
                    <li key={r.name}>
                      <div className="flex justify-between text-xs">
                        <span className="font-medium text-ink">
                          {r.name} <span className="text-ink-muted">· {r.region}</span>
                        </span>
                        <span className="font-semibold text-ink">{formatPrice(r.now, { decimals: 0 })}</span>
                      </div>
                      <div className="relative mt-2 h-1.5 rounded-full bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400">
                        <span className="absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-ink shadow" style={{ left: `${Math.min(Math.max(pos, 4), 96)}%` }} aria-hidden />
                      </div>
                      <div className="mt-1 flex justify-between text-[10px] text-ink-muted">
                        <span>Low {formatPrice(r.low, { decimals: 0 })}</span>
                        <span>High {formatPrice(r.high, { decimals: 0 })}</span>
                      </div>
                    </li>
                  );
                })}
              </ul>
              <Button asChild variant="outline" size="sm" className="mt-4 w-full border-dashed border-brand/40 text-brand hover:bg-lavender hover:text-brand-deep">
                <Link to={paths.compare}>
                  <Plus aria-hidden /> Compare more material
                </Link>
              </Button>
            </section>
          ) : (
            <section className="pi-card p-4" aria-label="Market context">
              <Tabs defaultValue="drivers">
                <TabsList className="h-9 bg-surface-muted">
                  {[
                    ["news", "News"],
                    ["drivers", "Drivers"],
                    ["suppliers", "Suppliers"],
                    ["players", "Top Players"],
                    ["apps", "Applications"],
                  ].map(([v, l]) => (
                    <TabsTrigger key={v} value={v!} className="text-xs data-[state=active]:text-brand-deep">
                      {l}
                    </TabsTrigger>
                  ))}
                </TabsList>
                <TabsContent value="news" className="mt-3 space-y-3">
                  {NEWS_FEED.map((n) => (
                    <article key={n.id}>
                      <p className="text-[11px] font-bold uppercase tracking-wide text-brand">{n.tag} <span className="font-normal normal-case text-ink-muted">· {n.meta}</span></p>
                      <h3 className="mt-0.5 text-sm font-semibold text-ink">{n.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{n.body}</p>
                    </article>
                  ))}
                </TabsContent>
                <TabsContent value="drivers" className="mt-3 space-y-2 text-sm leading-relaxed text-ink-muted">
                  <p>The primary use of {product?.name ?? "this material"} is in the production of synthetic rubber and plastics, so demand follows downstream tyre, packaging and consumer-goods output.</p>
                  <p>It is used in polymerisation processes such as polybutadiene and styrene-butadiene copolymers. Feedstock costs and cracker run-rates are the main short-term price drivers.</p>
                  <p>Upstream, it is derived from naphtha cracking and can be converted to intermediates used as fuel additives, which links its price to energy markets.</p>
                </TabsContent>
                {["suppliers", "players", "apps"].map((v) => (
                  <TabsContent key={v} value={v} className="mt-3 text-sm text-ink-muted">
                    Detailed {v === "players" ? "top player" : v} data for {product?.name ?? "this material"} is available on the Pro plan.
                    <Link to={paths.inrity} className="ml-1 inline-flex items-center gap-0.5 font-medium text-brand hover:underline">
                      Ask Inrity <ArrowUpRight className="size-3.5" aria-hidden />
                    </Link>
                  </TabsContent>
                ))}
              </Tabs>
            </section>
          )}
        </div>

        <div className="space-y-4">
          <AnalystInsights />
          <ActiveDisruptions />
        </div>
      </div>

      <AddToDashboardDialog open={addOpen} onOpenChange={setAddOpen} productName={product?.name ?? "this product"} />
    </div>
  );
}
