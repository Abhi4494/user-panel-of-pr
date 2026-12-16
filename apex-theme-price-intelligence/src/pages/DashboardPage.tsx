import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, ChevronUp, FlaskConical, Lock, Search } from "lucide-react";
import { Button, cn } from "@procure-resource/ui";
import { buildSparkline } from "@/data/series";
import { DISRUPTIONS } from "@/data/content";
import { listReports } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";
import { paths } from "@/lib/paths";
import { Sparkline } from "@/components/common/Sparkline";
import { PageTitle } from "@/components/common/PageTitle";

const RECENT = [
  { name: "Styrene", ago: "2d ago", dot: "bg-brand" },
  { name: "Chlorine", ago: "4d ago", dot: "bg-emerald-500" },
  { name: "Naphtha", ago: "6d ago", dot: "bg-amber-500" },
  { name: "Naphtha", ago: "6d ago", dot: "bg-amber-500" },
];

function SubscriptionsCard() {
  return (
    <section className="pi-card p-5" aria-labelledby="subs-h">
      <div className="flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded-xl bg-lavender text-brand"><FlaskConical className="size-5" aria-hidden /></span>
        <div className="mr-auto">
          <h2 id="subs-h" className="text-base font-bold text-ink">My Subscriptions</h2>
          <p className="text-xs text-ink-muted">Active materials</p>
        </div>
        <ChevronUp className="size-4 text-ink-muted" aria-hidden />
      </div>
      <p className="mt-4 text-5xl font-bold tracking-tight text-ink">
        148 <span className="text-sm font-normal text-ink-muted">of 200 Materials</span>
      </p>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-lavender" role="progressbar" aria-valuenow={148} aria-valuemin={0} aria-valuemax={200} aria-label="Subscribed materials">
        <div className="h-full rounded-full bg-gradient-to-r from-brand to-brand-deep" style={{ width: "74%" }} />
      </div>
      <p className="mt-2 text-xs text-ink-muted">Active subscriptions · 52 slots remaining</p>
      <div className="mt-4 border-t border-divider pt-3">
        <div className="flex justify-between"><p className="pi-eyebrow text-brand">Recently added</p><p className="text-[11px] text-ink-muted">Last 7 days</p></div>
        <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {RECENT.map((r, i) => (
            <li key={i} className="rounded-lg border border-divider bg-surface-muted px-2.5 py-1.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-ink"><span className={cn("size-1.5 rounded-full", r.dot)} aria-hidden />{r.name}</p>
              <p className="pl-3 text-[10px] text-ink-muted">{r.ago}</p>
            </li>
          ))}
        </ul>
        <Link to={paths.explore} className="mt-3 block text-center text-xs font-semibold text-brand hover:underline">View +148 more subscriptions →</Link>
      </div>
    </section>
  );
}

export function DashboardPage() {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [kind, setKind] = useState<"PCR" | "MCR">("PCR");
  const { data: reports } = useAsync(listReports, []);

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
          <SubscriptionsCard />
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
              <p className="mt-2 flex justify-between text-[11px] text-ink-muted"><span>12,000+ materials tracked</span><Link to={paths.explore} className="font-semibold text-brand hover:underline">View all products →</Link></p>
            </section>
            <section className="pi-card flex-1 p-4" aria-label="Bookmarks">
              <div className="flex items-center justify-between"><p className="pi-eyebrow text-brand">Bookmarks</p><span className="rounded-full bg-lavender px-2 py-0.5 text-[10px] font-semibold text-brand-deep">4 saved</span></div>
              <p className="text-[11px] text-ink-muted">Your saved products</p>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {[["Palm Oil", "Malaysia · USD/MT", "#7847DC", 940], ["Aluminium vs Coal", "China · USD/MT", "#00A0C7", 2400]].map(([n, s, c, b]) => (
                  <div key={String(n)} className="rounded-lg border border-divider p-2">
                    <p className="flex items-center gap-1 text-[11px] font-semibold text-ink"><span className="size-1.5 rounded-full" style={{ background: String(c) }} aria-hidden />{String(n)}</p>
                    <p className="text-[10px] text-ink-muted">{String(s)}</p>
                    <Sparkline values={buildSparkline(String(n), Number(b), 10)} color={String(c)} height={32} fill={false} />
                  </div>
                ))}
              </div>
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
              <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cn("rounded-full px-3.5 py-1 text-xs font-semibold", kind === k ? "bg-brand text-white" : "text-brand-deep")}>{k}</button>
            ))}
          </div>
        </div>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          {(reports ?? []).map((r) => (
            <article key={r.id} className="rounded-xl border border-divider p-3.5">
              <div className="flex items-center gap-2 text-[10px] text-ink-muted">
                <span className="rounded bg-lavender px-1.5 py-0.5 font-bold text-brand-deep">{kind}</span>
                <span>{r.date} · {r.read}</span>
                {r.locked && <span className="ml-auto inline-flex items-center gap-1 rounded bg-surface-muted px-1.5 py-0.5 font-semibold"><Lock className="size-3" aria-hidden />Locked</span>}
              </div>
              <h3 className="mt-2 text-sm font-semibold leading-snug text-ink">{r.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-muted">{r.blurb}</p>
            </article>
          ))}
        </div>
        <Link to={paths.explore} className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline">Browse all 240+ reports <ArrowRight className="size-3" aria-hidden /></Link>
      </section>

      <section className="grid place-items-center gap-1 rounded-2xl bg-gradient-to-br from-lavender to-lavender-strong px-6 py-12 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-ink">Stop reacting to the market. Start predicting it.</h2>
        <p className="text-sm text-ink-muted">Looking for More Products</p>
        <Button variant="outline" className="mt-3 bg-white">Talk to sales</Button>
      </section>
    </div>
  );
}
