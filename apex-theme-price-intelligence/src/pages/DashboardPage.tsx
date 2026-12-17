import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ExternalLink } from "lucide-react";
import { Button, cn } from "@procure-resource/ui";
import { DISRUPTIONS } from "@/data/content";
import { getBookmarks, getDashboardOverview, getReportShowcase, getTopGainers, REPORT_LIST_URL, type DashboardReport, type ReportKind } from "@/services/dashboard";
import { useAsync } from "@/lib/useAsync";
import { paths } from "@/lib/paths";
import { Sparkline } from "@/components/common/Sparkline";
import { GainerCarousel } from "@/components/dashboard/GainerCarousel";
import bookmarkDotPrimary from "@/assets/dashboard/bookmark-dot-1.svg";
import bookmarkDotViolet from "@/assets/dashboard/bookmark-dot-2.svg";
import lockIcon from "@/assets/dashboard/icon-lock.svg";
import searchIcon from "@/assets/dashboard/icon-search.svg";

const BOOKMARK_COLORS = ["#7847DC", "#8B5CF6"];
const BOOKMARK_DOTS = [bookmarkDotPrimary, bookmarkDotViolet];
const KIND_LABEL: Record<ReportKind, string> = { PCR: "Production Cost Report", MCR: "Manufacturing Cost Report" };
const n = (v: number) => v.toLocaleString("en-US");

/* Figma "Re - Branding" dashboard: white cards with the strong border, 8px radius; purple-tinted surfaces inside. */
const CARD = "rounded-lg border border-strong bg-white";
const CARD_LABEL = "text-[11px] font-semibold uppercase tracking-widest text-[#6e3fd0]";
const PILL_LINK = "inline-flex h-6 items-center gap-3 whitespace-nowrap rounded-full border border-brand px-3.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

const REPORT_CARD = "relative flex flex-col gap-2.5 rounded-2xl border border-brand-subtle bg-white p-5 shadow-[0px_14px_30px_-8px_#1e0a4a0f]";
const BADGE = "inline-flex shrink-0 items-center gap-1 rounded-full border border-brand-subtle bg-white px-2 py-1 text-[10px] font-semibold uppercase leading-none text-[#3c1998]";

function ReportCard({ report, kind }: { report: DashboardReport; kind: ReportKind }) {
  return (
    <article className={REPORT_CARD}>
      <div className="flex items-center gap-2.5">
        <span className="shrink-0 rounded-full bg-[#f1ecfe] px-2.5 py-1 text-[11px] font-semibold leading-none text-brand-deep">{KIND_LABEL[kind]}</span>
        <span className="min-w-0 truncate text-xs text-ink-muted">{[report.date, report.meta].filter(Boolean).join(" · ")}</span>
        {report.locked ? (
          <span className={cn(BADGE, "ml-auto")}><img src={lockIcon} alt="" className="size-2.5" />Locked</span>
        ) : (
          <span className={cn(BADGE, "ml-auto")}>PDF</span>
        )}
      </div>
      <h3 className="text-base font-bold leading-snug text-ink">{report.title}</h3>
      <p className="line-clamp-2 text-sm leading-relaxed text-[#4b5563]">{report.blurb}</p>
      {report.url && (
        <a href={report.url} target="_blank" rel="noreferrer" className="mt-auto inline-flex w-fit items-center gap-1 pt-1 text-sm font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          {report.locked ? "View details" : "View report"}<ExternalLink className="size-3.5" aria-hidden /><span className="sr-only"> (opens in a new tab): {report.title}</span>
        </a>
      )}
    </article>
  );
}

function LibraryCard({ kind, total }: { kind: ReportKind; total: number }) {
  return (
    <article className={cn(REPORT_CARD, "justify-between border-brand-subtle bg-gradient-to-br from-[#f1ecfe] to-white")}>
      <div className="flex flex-col gap-2.5">
        <span className="w-fit rounded-full bg-brand px-2.5 py-1 text-[10px] font-bold uppercase leading-none text-white">{n(total)}+ reports</span>
        <h3 className="text-base font-bold leading-snug text-ink">Explore the full {KIND_LABEL[kind]} library</h3>
        <p className="text-sm leading-relaxed text-[#4b5563]">Every {KIND_LABEL[kind]} on Procurement Resource — search and open on the store.</p>
      </div>
      <a href={REPORT_LIST_URL[kind]} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-1.5 pt-1 text-sm font-semibold text-brand hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">Explore more<ArrowRight className="size-4" aria-hidden /></a>
    </article>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"PCR" | "MCR">("PCR");
  const overview = useAsync(getDashboardOverview, []);
  const gainers = useAsync(getTopGainers, []);
  const bookmarks = useAsync(getBookmarks, []);
  const showcase = useAsync(() => getReportShowcase(kind), [kind]);
  const reports = showcase.data?.reports;

  const search = (e: FormEvent) => {
    e.preventDefault();
    navigate(`${paths.explore}${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ""}`);
  };

  return (
    <div className="flex min-h-full w-full flex-col gap-6 bg-canvas px-3 pb-6 pt-6">
      <h1 className="sr-only">Price Intelligence</h1>

      <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-[437fr_289fr_443fr]">
        <section className="relative flex flex-col overflow-hidden rounded-lg border border-strong bg-gradient-to-r from-[#faf5ff] to-white" aria-labelledby="hero-h">
          <div className="px-[27px] pt-[21px]">
            <p className={CARD_LABEL}>Subscribed materials</p>
            <h2 id="hero-h" className="mt-4 max-w-[440px] text-3xl font-bold text-[#1f2937]">A living workspace built around you</h2>
            <Button asChild className="mt-5 h-9 w-fit gap-[11px] rounded-[10px] bg-brand bg-gradient-to-b from-white/[0.18] to-white/0 pl-[18px] pr-[23px] text-sm font-semibold shadow-[0px_6px_12px_-2px_#7847db73]">
              <Link to={paths.workspace}>My Products <span className="text-sm">→</span></Link>
            </Button>
          </div>
          <GainerCarousel gainers={gainers.data} loading={gainers.loading} />
        </section>

        <section className={cn(CARD, "flex flex-col px-4 pb-3 pt-4")} aria-label="Market disruption">
          <div className="flex flex-1 flex-col">
            <p className={CARD_LABEL}>Market disruption</p>
            <p className="mt-2 text-[11px] uppercase tracking-wide text-[#94a3b8]">2 live · 1 critical</p>
            <p className="mt-4 text-sm leading-relaxed text-[#64748b]">Prices surge as EU demand tightens battery-grade supply.</p>
            <ul className="mb-3 mt-3 space-y-1.5">
              {DISRUPTIONS.filter((d) => d.status === "Active").slice(0, 3).map((d) => (
                <li key={d.id} className="flex items-center gap-2 rounded-lg bg-[#faf7ff] px-2.5 py-1.5 text-xs">
                  <span className={cn("size-1.5 shrink-0 rounded-full", d.severity === "Critical" ? "bg-red-500" : d.severity === "High" ? "bg-orange-500" : "bg-amber-400")} aria-hidden />
                  <span className="truncate font-semibold text-ink">{d.facility}</span>
                  <span className="ml-auto shrink-0 text-ink-muted">{d.product}</span>
                </li>
              ))}
            </ul>
            <Link to={paths.disruption} className={cn(PILL_LINK, "mt-auto self-start")}>View disruptions <span className="text-sm">→</span></Link>
          </div>
          <div className="mt-3 border-t border-[#e5e8ed] pt-4">
            <p className={CARD_LABEL}>News</p>
            <p className="mt-2 text-lg font-bold leading-snug text-[#1e293b]">EU announces new tariffs on imported polymers</p>
            <hr className="my-2 border-divider" />
            <p className="text-[11px] text-[#64748b]">Steel demand climbs in Southeast Asia as construction rebounds.</p>
            <Link to={paths.news} className={cn(PILL_LINK, "mt-[19px]")}>View all news <span className="text-sm">→</span></Link>
          </div>
        </section>

        <div className="flex flex-col gap-2 md:col-span-2 md:grid md:grid-cols-2 md:items-start xl:col-span-1 xl:flex xl:flex-col xl:items-stretch">
          <section className={cn(CARD, "flex flex-col px-3.5 pb-1 pt-4")} aria-label="Explore products">
            <p className={CARD_LABEL}>Explore products</p>
            <h2 className="mt-1 text-lg font-bold text-[#1e293b]">Browse the material universe</h2>
            <form onSubmit={search} className="relative mt-3.5">
              <img src={searchIcon} alt="" aria-hidden className="pointer-events-none absolute left-[11px] top-1/2 size-4 -translate-y-1/2" />
              <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => { if (!q.trim()) navigate(`${paths.explore}?panel=1`); }} onClick={() => { if (!q.trim()) navigate(`${paths.explore}?panel=1`); }} aria-label="Search products" placeholder='e.g. "recycled aluminium sheet"' className="h-[34px] w-full rounded-lg border border-divider bg-surface-muted pl-[37px] pr-3 text-sm text-ink shadow-[0px_4px_12px_0px_#0000000f] placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20" />
            </form>
            <div className="mt-auto flex items-center justify-between gap-3 pt-6">
              <p className="text-[11px] text-[#64748b]">{overview.data ? `${n(overview.data.products)} materials tracked` : "Materials tracked"}</p>
              <Link to={paths.explore} className="inline-flex h-6 items-center gap-1 whitespace-nowrap text-xs font-semibold text-brand hover:underline">View all products <span className="text-xs">→</span></Link>
            </div>
          </section>

          <section className={cn(CARD, "flex flex-1 flex-col")} aria-label="Bookmarks">
            <div className="flex items-center justify-between px-5 pb-3.5 pt-[18px]">
              <div className="flex flex-col gap-0.5 text-[11px]">
                <p className="font-semibold uppercase tracking-widest text-brand">Bookmarks</p>
                <p className="text-ink-placeholder">Your saved products</p>
              </div>
              <span className="rounded-full bg-brand-subtle px-2 py-[3px] text-[10px] font-semibold uppercase tracking-wide text-brand">{bookmarks.data ? `${n(bookmarks.data.total)} saved` : "…"}</span>
            </div>
            <div className="flex flex-1 flex-col justify-center px-5 py-2">
              {bookmarks.data && bookmarks.data.items.length === 0 ? (
                <p className="rounded-[10px] border border-dashed border-divider p-3 text-center text-xs text-ink-muted">Nothing saved yet. Save a graph from any product to see it here.</p>
              ) : (
                <div className="grid grid-cols-2 gap-2.5">
                  {(bookmarks.data?.items ?? [null, null]).map((b, i) => (
                    <div key={b?.id ?? i} className="flex min-w-0 flex-col gap-2 rounded-[10px] bg-[#faf7ff] p-3">
                      {b ? (
                        <>
                          <p className="flex items-center gap-1.5 text-sm font-semibold text-ink"><img src={BOOKMARK_DOTS[i % 2]} alt="" aria-hidden className="size-2.5 shrink-0" /><span className="truncate" title={b.title}>{b.title}</span></p>
                          <p className="truncate text-[11px] text-ink-placeholder">{b.subtitle || " "}</p>
                          <div className="h-6 w-[140px] max-w-full">
                            {b.values.length > 1 && <Sparkline values={b.values} color={BOOKMARK_COLORS[i % 2]} height={24} fill={false} strokeWidth={1.5} />}
                          </div>
                        </>
                      ) : (
                        <div className="h-[72px] animate-pulse rounded bg-lavender" />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="mt-auto px-5 pb-4 pt-3">
              <Button asChild className="h-auto w-full gap-1.5 rounded-[40px] px-4 py-2.5 text-xs font-semibold"><Link to={paths.workspace}>View Dashboards <span>→</span></Link></Button>
            </div>
          </section>
        </div>
      </div>

      <section className="rounded-lg border border-divider bg-white px-[26px] pb-7 pt-[21px]" aria-labelledby="research-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="research-h" className="text-3xl font-bold text-[#0f172a]">Reports built by analysts, delivered weekly.</h2>
          <div role="group" aria-label="Report type" className="inline-flex items-center rounded-lg border border-brand-subtle bg-white p-1">
            {(["PCR", "MCR"] as const).map((k) => (
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("rounded-md px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand", kind === k ? "bg-brand text-white" : "text-ink-muted hover:bg-brand-subtle")}>{KIND_LABEL[k]}</button>
            ))}
          </div>
        </div>
        <div className={cn("mt-6 grid gap-4 transition-opacity md:grid-cols-2 xl:grid-cols-3", showcase.loading && reports && "opacity-60")} aria-busy={showcase.loading}>
          {!reports && showcase.loading && Array.from({ length: 6 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-2xl bg-lavender/60" />)}
          {showcase.error && !reports && <p className="col-span-full rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">Could not load reports right now. Please try again.</p>}
          {reports?.length === 0 && <p className="col-span-full text-sm text-ink-muted">No reports to show yet.</p>}
          {reports?.map((r) => <ReportCard key={r.id} report={r} kind={kind} />)}
          {reports && reports.length > 0 && <LibraryCard kind={kind} total={showcase.data?.total ?? 0} />}
        </div>
      </section>

      <section className="flex min-h-[296px] flex-col items-center justify-center gap-6 rounded-lg border border-[#f3f4f6] bg-gradient-to-r from-[#f5f1ff] via-[#ece1fd] to-[#dccdf7] px-6 py-14 text-center sm:px-20">
        <h2 className="max-w-[780px] text-3xl font-bold text-ink">Stop reacting to the market. Start predicting it.</h2>
        <p className="max-w-[600px] text-sm leading-relaxed text-[#4b5563]">Looking for More Products</p>
        <Button variant="outline" className="h-auto rounded-xl border-[1.5px] border-[#ddd0f8] bg-white px-[30px] py-4 text-sm font-semibold text-ink hover:bg-white/80">Talk to sales</Button>
      </section>
    </div>
  );
}
