import { KpiCard, Skeleton, cn } from "@procure-resource/ui";
import type { DisruptionKpi } from "@/features/price-intelligence/data/disruptions";
import { KPI_STYLE, TREND_STYLE } from "./styles";

function TrendChip({ kpi }: { kpi: DisruptionKpi }) {
  const trend = TREND_STYLE[kpi.trend.kind];
  return (
    <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-[3px] text-[10px] font-semibold", trend.chip ?? KPI_STYLE[kpi.tone].up)}>
      <span aria-hidden className="text-[9px] font-bold">{trend.glyph}</span>
      {kpi.trend.label}
    </span>
  );
}

interface DisruptionKpisProps {
  /** `undefined` while the feed is loading. */
  kpis: DisruptionKpi[] | undefined;
}

/** The headline tiles above the filters: one library `KpiCard` per entry the API returns. */
export function DisruptionKpis({ kpis }: DisruptionKpisProps) {
  if (!kpis) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-hidden>
        {Array.from({ length: 4 }, (_, i) => (
          <Skeleton key={i} className="h-[98px] rounded-[14px]" />
        ))}
      </div>
    );
  }

  return (
    <section aria-label="Disruption summary" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kpis.map((kpi) => (
        <KpiCard
          key={kpi.id}
          className={cn("min-h-[98px] rounded-[14px] px-[19px] pb-3.5 pt-[17px] hover:shadow-none", KPI_STYLE[kpi.tone].card)}
          label={<span className={cn("text-[10.5px] font-semibold uppercase tracking-[0.08em]", KPI_STYLE[kpi.tone].label)}>{kpi.label}</span>}
          value={<span className="text-4xl leading-none text-slate-900">{kpi.value}</span>}
          subLabel={
            <span className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-500">{kpi.caption}</span>
              <TrendChip kpi={kpi} />
            </span>
          }
        />
      ))}
    </section>
  );
}
