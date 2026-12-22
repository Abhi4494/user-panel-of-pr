import { Link } from "react-router-dom";
import { X } from "lucide-react";
import { cn } from "@procure-resource/ui";
import type { Disruption } from "@/features/price-intelligence/data/content";
import { disruptionTiming } from "@/features/price-intelligence/data/disruptions";
import { formatAgo, formatCapacityShort, formatDaysAgo, formatGlobalShare } from "@/features/price-intelligence/lib/format";
import { SEVERITY_STYLE, STATUS_STYLE } from "./styles";

interface DisruptionCardProps {
  item: Disruption;
  /** In-app page with more on this event (shown as a link); omit when there is none. */
  detailPath?: string;
  /** Maximum score, for "6.0 /12". */
  maxScore: number;
  onClose: () => void;
  className?: string;
}

/** The details card that opens next to a pin on the map. Every value comes from the event it is given. */
export function DisruptionCard({ item, detailPath, maxScore, onClose, className }: DisruptionCardProps) {
  const severity = SEVERITY_STYLE[item.severity];
  const status = STATUS_STYLE[item.status];
  const timing = disruptionTiming(item);
  const facts: [label: string, value: string][] = [
    ["Type", item.type],
    ["Product", item.product],
    ["Capacity", formatCapacityShort(item.volumeKtpa)],
    ["Share", formatGlobalShare(item.sharePct)],
  ];

  return (
    <article aria-label={`${item.facility} details`} className={cn("w-[320px] rounded-xl border border-divider bg-white p-3 shadow-[0_4px_12px_#0000001a]", className)}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="text-[15px] font-semibold leading-snug text-slate-900">{item.facility}</h3>
          <p className="mt-0.5 text-xs text-slate-500">{item.facilityType} · {item.city}, {item.country}</p>
        </div>
        <button type="button" aria-label="Close details" onClick={onClose} className="-mr-1 -mt-1 grid size-7 shrink-0 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40">
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2">
        <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.08em]", severity.pill)}>
          <span aria-hidden className={cn("size-1.5 rounded-full", severity.dot)} />
          {item.severity} impact
        </span>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px]">
          <span className="text-[10px] font-medium tracking-[0.06em] text-ink-muted">Score</span>
          <span className="font-semibold text-slate-900">{item.score.toFixed(1)}</span>
          <span className="-ml-1 text-slate-400">/{maxScore}</span>
        </span>
      </div>

      <hr className="my-3 border-slate-100" />

      <dl className="grid grid-cols-2 gap-1.5">
        {facts.map(([label, value]) => (
          <div key={label} className="rounded-lg bg-slate-50 px-2.5 py-2">
            <dt className="text-[10px] font-bold uppercase tracking-[0.08em] text-slate-400">{label}</dt>
            <dd className="mt-1 text-[11px] font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-3.5">
        <div className="flex items-baseline justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-ink">Duration</span>
          <span className="text-[13px] text-ink">{timing.total} {timing.total === 1 ? "day" : "days"}</span>
        </div>
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-[3px] bg-slate-200" role="progressbar" aria-label="Event progress" aria-valuemin={0} aria-valuemax={timing.total} aria-valuenow={timing.elapsed}>
          <div className={cn("h-full rounded-[3px] bg-linear-to-r/srgb", severity.bar)} style={{ width: `${timing.progress * 100}%` }} />
        </div>
        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="text-ink-muted">Started {formatDaysAgo(timing.elapsed)}</span>
          <span className={cn("font-medium", severity.text)}>{item.status === "Resolved" ? "Resolved" : `${timing.remaining}d remaining`}</span>
        </div>
      </div>

      <hr className="my-3 border-divider" />

      <div className="flex items-center justify-between gap-3 text-[11px]">
        {detailPath ? (
          <Link to={detailPath} className="rounded text-xs font-semibold text-violet-600 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40">
            View {item.product} price trend <span aria-hidden>→</span>
          </Link>
        ) : (
          <span />
        )}
        <span className="inline-flex items-center gap-1 font-medium text-slate-600">
          <span aria-hidden className={cn("size-1.5 rounded-full", status.dot)} />
          {status.label} · {formatAgo(item.updatedAt)}
        </span>
      </div>
    </article>
  );
}
