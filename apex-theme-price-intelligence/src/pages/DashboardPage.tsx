import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronUp, ExternalLink, FlaskConical, Lock, Search } from "lucide-react";
import { Button, cn } from "@procure-resource/ui";
import { DISRUPTIONS } from "@/data/content";
import { ageLabel, getBookmarks, getDashboardOverview, getReportShowcase, REPORT_LIST_URL, type DashboardOverview, type ReportKind } from "@/services/dashboard";
import { useAsync } from "@/lib/useAsync";
import { paths } from "@/lib/paths";
import { Sparkline } from "@/components/common/Sparkline";
import { PageTitle } from "@/components/common/PageTitle";

const BOOKMARK_COLORS = ["#7847DC", "#00A0C7"];
const KIND_LABEL: Record<ReportKind, string> = { PCR: "Production Cost Report", MCR: "Manufacturing Cost Report" };
const DOTS = ["bg-brand", "bg-emerald-500", "bg-amber-500", "bg-sky-500"];
const n = (v: number) => v.toLocaleString("en-US");

function SubscriptionsCard({ overview, loading }: { overview: DashboardOverview | undefined; loading: boolean }) {
  return (
    <section className="pi-card p-5" aria-labelledby="subs-h" aria-busy={loading}>
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-lavender text-brand"><FlaskConical className="size-5" aria-hidden /></span>
        <div className="mr-auto">
          <h2 id="subs-h" className="text-base font-bold text-ink">My Subscriptions</h2>
          <p className="text-xs text-ink-muted">Active subscriptions</p>
        </div>
        <ChevronUp className="size-4 text-ink-muted" aria-hidden />
      </div>
      <p className="mt-4 text-5xl font-bold tracking-tight text-ink">
        {overview ? n(overview.subscriptions) : "…"} <span className="text-sm font-normal text-ink-muted">subscriptions</span>
      </p>
      <p className="mt-2 text-xs text-ink-muted">{overview ? `Across ${n(overview.products)} price-tracked materials` : "Loading…"}</p>
      <div className="mt-4 border-t border-divider pt-3">
        <div className="flex justify-between"><p className="pi-eyebrow text-brand">Recently added</p><p className="text-[11px] text-ink-muted">Latest</p></div>
        {overview && overview.recent.length === 0 ? (
          <p className="mt-2 text-xs text-ink-muted">No active subscriptions yet.</p>
        ) : (
          <ul className="mt-2 grid grid-cols-2 gap-2">
            {(overview?.recent ?? Array.from({ length: 4 }, () => null)).map((r, i) => (
              <li key={i} className="min-w-0 rounded-lg border border-divider bg-surface-muted px-2.5 py-1.5">
                {r ? (
                  <>
                    <p className="flex items-start gap-1.5 text-xs font-semibold leading-snug text-ink"><span className={cn("mt-1 size-1.5 shrink-0 rounded-full", DOTS[i % DOTS.length])} aria-hidden /><span className="line-clamp-2 break-words" title={r.name}>{r.name}</span></p>
                    <p className="whitespace-nowrap pl-3 text-[10px] text-ink-muted">{ageLabel(r.startedAt)}</p>
                  </>
                ) : (
                  <div className="h-7 animate-pulse rounded bg-lavender" />
                )}
              </li>
            ))}
          </ul>
        )}
        <Link to={paths.workspace} className="mt-3 block text-center text-xs font-semibold text-brand hover:underline">{overview ? `View all ${n(overview.subscriptions)} subscriptions →` : "View subscriptions →"}</Link>
      </div>
    </section>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"PCR" | "MCR">("PCR");
  const overview = useAsync(getDashboardOverview, []);
  const bookmarks = useAsync(getBookmarks, []);
  const showcase = useAsync(() => getReportShowcase(kind), [kind]);
  const reports = showcase.data?.reports;

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`${paths.explore}${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };

  return (
    <div className="w-full space-y-5 p-4 sm:p-6">
      <PageTitle
        className="mb-0"
        title={
          <>
            Price <span className="text-brand">Intelligence</span>
          </>
        }
        subtitle="Your subscribed materials, market moves and research in one place"
      />

      <div className="grid gap-4 lg:grid-cols-[1.15fr_1fr]">
        <section className="pi-card relative grid items-center gap-5 overflow-hidden bg-gradient-to-br from-white via-white to-lavender p-6 md:grid-cols-2" aria-labelledby="hero-h">
          <div>
            <p className="pi-eyebrow text-brand">Subscribed materials</p>
            <h2 id="hero-h" className="mt-2 max-w-sm text-[32px] font-bold leading-tight tracking-tight text-ink">A living workspace built around you</h2>
            <Button asChild className="mt-4"><Link to={paths.workspace}>My Products</Link></Button>
          </div>
          <SubscriptionsCard overview={overview.data} loading={overview.loading} />
        </section>

        <div className="grid gap-4 sm:grid-cols-2">
          <section className="pi-card flex flex-col p-4" aria-label="Market disruption">
            <p className="pi-eyebrow">Market disruption</p>
            <p className="text-[11px] text-ink-muted">2 live · 1 critical</p>
            <p className="mt-2 text-sm text-ink-muted">Prices surge as EU demand tightens battery-grade supply.</p>
            <ul className="mt-3 space-y-1.5">
              {DISRUPTIONS.filter((d) => d.status === "Active").slice(0, 3).map((d) => (
                <li key={d.id} className="flex items-center gap-2 rounded-lg bg-surface-muted px-2.5 py-1.5 text-xs">
                  <span className={cn("size-1.5 shrink-0 rounded-full", d.severity === "Critical" ? "bg-red-500" : d.severity === "High" ? "bg-orange-500" : "bg-amber-400")} aria-hidden />
                  <span className="truncate font-medium text-ink">{d.facility}</span>
                  <span className="ml-auto shrink-0 text-ink-muted">{d.product}</span>
                </li>
              ))}
            </ul>
            <Link to={paths.disruption} className="mt-auto pt-3 text-xs font-semibold text-brand hover:underline">View disruptions →</Link>
            <hr className="my-3 border-divider" />
            <p className="pi-eyebrow">News</p>
            <p className="mt-1 text-sm font-semibold text-ink">EU announces new tariffs on imported polymers</p>
            <Link to={paths.news} className="pt-2 text-xs font-semibold text-brand hover:underline">View news →</Link>
          </section>

          <div className="flex flex-col gap-4">
            <section className="pi-card p-4" aria-label="Explore products">
              <p className="pi-eyebrow text-brand">Explore products</p>
              <h2 className="mt-1 text-base font-bold text-ink">Browse the material universe</h2>
              <form onSubmit={search} className="relative mt-3">
                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
                <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" placeholder='e.g. "recycled aluminium sheet"' className="h-9 w-full rounded-lg border border-divider bg-surface-muted pl-9 pr-3 text-xs focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20" />
              </form>
              <p className="mt-2 flex justify-between text-[11px] text-ink-muted"><span>{overview.data ? `${n(overview.data.products)} materials tracked` : "Materials tracked"}</span><Link to={paths.explore} className="font-semibold text-brand hover:underline">View all products →</Link></p>
            </section>
            <section className="pi-card flex-1 p-4" aria-label="Bookmarks">
              <div className="flex items-center justify-between"><p className="pi-eyebrow text-brand">Bookmarks</p><span className="rounded-full bg-lavender px-2 py-0.5 text-[10px] font-semibold text-brand-deep">{bookmarks.data ? `${n(bookmarks.data.total)} saved` : "…"}</span></div>
              <p className="text-[11px] text-ink-muted">Your saved products</p>
              {bookmarks.data && bookmarks.data.items.length === 0 ? (
                <p className="mt-3 rounded-lg border border-dashed border-divider p-3 text-center text-xs text-ink-muted">Nothing saved yet. Save a graph from any product to see it here.</p>
              ) : (
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {(bookmarks.data?.items ?? [null, null]).map((b, i) => (
                    <div key={b?.id ?? i} className="min-w-0 rounded-lg border border-divider p-2">
                      {b ? (
                        <>
                          <p className="flex items-center gap-1 text-[11px] font-semibold text-ink"><span className="size-1.5 shrink-0 rounded-full" style={{ background: BOOKMARK_COLORS[i % 2] }} aria-hidden /><span className="truncate" title={b.title}>{b.title}</span></p>
                          <p className="truncate text-[10px] text-ink-muted">{b.subtitle || "\u00a0"}</p>
                          {b.values.length > 1 ? <Sparkline values={b.values} color={BOOKMARK_COLORS[i % 2]} height={32} fill={false} /> : <div className="h-8" />}
                        </>
                      ) : (
                        <div className="h-[72px] animate-pulse rounded bg-lavender" />
                      )}
                    </div>
                  ))}
                </div>
              )}
              <Button asChild className="mt-3 w-full" size="sm"><Link to={paths.workspace}>View Dashboards →</Link></Button>
            </section>
          </div>
        </div>
      </div>

      <section className="pi-card p-5" aria-labelledby="research-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="pi-eyebrow text-brand">Research</p>
            <h2 id="research-h" className="text-lg font-bold text-ink">Reports built by analysts, delivered weekly.</h2>
          </div>
          <div role="group" aria-label="Report type" className="inline-flex rounded-full bg-lavender p-0.5">
            {(["PCR", "MCR"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("rounded-full px-3.5 py-1 text-xs font-semibold", kind === k ? "bg-brand text-white" : "text-brand-deep")}>{KIND_LABEL[k]}</button>
            ))}
          </div>
        </div>
        <div className={cn("mt-4 grid gap-3 transition-opacity md:grid-cols-3", showcase.loading && reports && "opacity-60")} aria-busy={showcase.loading}>
          {!reports && showcase.loading && Array.from({ length: 6 }, (_, i) => <div key={i} className="h-40 animate-pulse rounded-xl bg-lavender/60" />)}
          {showcase.error && !reports && <p className="col-span-full rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">Could not load reports right now. Please try again.</p>}
          {reports?.length === 0 && <p className="col-span-full text-sm text-ink-muted">No reports to show yet.</p>}
          {reports?.map((r) => (
            <article key={r.id} className="flex flex-col rounded-xl border border-divider p-3.5">
              <div className="flex items-center gap-2 text-[10px] text-ink-muted">
                <span className="rounded bg-lavender px-1.5 py-0.5 font-bold text-brand-deep">{KIND_LABEL[kind]}</span>
                <span className="truncate">{[r.date, r.meta].filter(Boolean).join(" · ")}</span>
                {r.locked && <span className="ml-auto inline-flex shrink-0 items-center gap-1 rounded-full border border-divider px-1.5 py-0.5 font-semibold uppercase"><Lock className="size-3" aria-hidden />Locked</span>}
              </div>
              <h3 className="mt-2 text-sm font-semibold leading-snug text-ink">{r.title}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">{r.blurb}</p>
              {r.url && <a href={r.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex items-center gap-1 pt-3 text-xs font-semibold text-brand hover:underline">{r.locked ? "View details" : "View report"} <ExternalLink className="size-3" aria-hidden /></a>}
            </article>
          ))}
          {reports && reports.length > 0 && (
            <article className="flex flex-col justify-between rounded-xl border border-divider bg-gradient-to-br from-lavender/50 to-white p-3.5">
              <div>
                <span className="rounded-full bg-brand px-2 py-0.5 text-[10px] font-bold uppercase text-white">{n(showcase.data?.total ?? 0)}+ reports</span>
                <h3 className="mt-2 text-sm font-semibold leading-snug text-ink">Explore the full {KIND_LABEL[kind]} library</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-muted">Every {KIND_LABEL[kind]} on Procurement Resource, searchable on the store.</p>
              </div>
              <a href={REPORT_LIST_URL[kind]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 pt-3 text-xs font-semibold text-brand hover:underline">Explore more <ArrowRight className="size-3" aria-hidden /></a>
            </article>
          )}
        </div>
      </section>

      <section className="grid place-items-center gap-1 rounded-2xl bg-gradient-to-br from-lavender to-lavender-strong px-6 py-12 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Stop reacting to the market. Start predicting it.</h2>
        <p className="text-sm text-ink-muted">Looking for More Products</p>
        <Button variant="outline" className="mt-3 bg-white">Talk to sales</Button>
      </section>
    </div>
  );
}
