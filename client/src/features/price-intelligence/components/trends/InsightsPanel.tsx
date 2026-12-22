import { Link } from "react-router-dom";
import { Skeleton } from "@procure-resource/ui";
import { DISRUPTIONS } from "@/features/price-intelligence/data/content";
import { listInsights } from "@/features/price-intelligence/services/priceIntelligence";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";
import { paths } from "@/features/price-intelligence/lib/paths";

const severityDot: Record<string, string> = { Critical: "bg-red-500", High: "bg-orange-500", Medium: "bg-amber-400", Low: "bg-gray-400" };
const severityPill: Record<string, string> = {
  Critical: "bg-error-subtle text-red-600",
  High: "bg-orange-100 text-orange-600",
  Medium: "bg-warning-subtle text-amber-600",
  Low: "bg-gray-100 text-gray-600",
};

export function AnalystInsights() {
  const { data, loading } = useAsync(listInsights, []);
  return (
    <section className="pi-card flex min-h-0 flex-col p-4" aria-labelledby="insights-h">
      <h2 id="insights-h" className="text-sm font-semibold text-ink">
        Analyst Insights
      </h2>
      <ul className="pi-scroll mt-2 max-h-[300px] divide-y divide-divider overflow-y-auto">
        {loading && !data
          ? Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="my-2 h-12" />)
          : data?.map((i) => (
              <li key={i.id} className="py-2.5">
                <p className="text-[13px] font-medium leading-snug text-ink">{i.title}</p>
                <p className="mt-1 text-[11px] text-ink-muted">{i.ago}</p>
              </li>
            ))}
      </ul>
      <Link to={paths.news} className="mt-2 text-center text-xs font-semibold text-brand hover:underline">
        View all intelligence &amp; insights
      </Link>
    </section>
  );
}

export function ActiveDisruptions() {
  const active = DISRUPTIONS.filter((d) => d.status !== "Resolved");
  return (
    <section className="pi-card p-4" aria-labelledby="disruptions-h">
      <div className="flex items-center justify-between">
        <h2 id="disruptions-h" className="text-sm font-semibold text-ink">
          Active Disruptions
        </h2>
        <span className="flex items-center gap-1.5">
          <span className="rounded bg-red-500 px-1.5 py-0.5 text-[10px] font-bold text-white">{active.length} Active</span>
          <span className="rounded bg-error-subtle px-1.5 py-0.5 text-[10px] font-bold text-red-600">LIVE</span>
        </span>
      </div>
      <p className="mt-2 rounded-lg bg-error-subtle px-2.5 py-1.5 text-[11px] font-medium text-red-600">1 Critical · 2 High severity — requires attention</p>
      <ul className="mt-2 divide-y divide-divider">
        {active.slice(0, 3).map((d) => (
          <li key={d.id} className="py-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                  <span className={`size-1.5 rounded-full ${severityDot[d.severity]}`} aria-hidden />
                  <span className="truncate">{d.facility}</span>
                </p>
                <p className="mt-0.5 truncate pl-3 text-[11px] text-ink-muted">
                  {d.country} · {d.region}
                </p>
              </div>
              <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-semibold ${severityPill[d.severity]}`}>{d.severity}</span>
            </div>
            <div className="mt-1.5 flex items-center gap-2 pl-3">
              <span className="rounded bg-lavender px-1.5 py-0.5 text-[10px] font-semibold text-brand-deep">{d.product}</span>
              <span className="text-[11px] text-ink-muted">{d.volumeKtpa} kt/yr</span>
              <span className="ml-auto text-[11px] text-ink-placeholder">{d.daysLeft}d</span>
            </div>
          </li>
        ))}
      </ul>
      <Link to={paths.disruption} className="mt-1 block text-center text-xs font-semibold text-brand hover:underline">
        View all disruptions &amp; analysis
      </Link>
    </section>
  );
}
