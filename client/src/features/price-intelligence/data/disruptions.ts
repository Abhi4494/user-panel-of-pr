import {
  SEVERITIES,
  DISRUPTION_TYPES,
  type Disruption,
  type DisruptionRegion,
  type DisruptionType,
  type Methodology,
  type Severity,
} from "@/features/price-intelligence/data/content";
import { clamp } from "@/features/price-intelligence/lib/format";
import { projectLonLat, type MapPoint } from "@/features/price-intelligence/data/worldMap";

/**
 * Everything the Live Disruption page needs, shaped the way the API should return it: the events, the headline KPIs, the
 * filter options and the methodology text. The page renders whatever arrives, so adding a severity, a KPI or a
 * methodology factor is a data change, not a UI change.
 */

export type KpiTone = "brand" | "critical" | "high" | "planned";
export type KpiTrendKind = "up" | "down" | "flat" | "ok" | "warn";

export interface DisruptionKpi {
  id: string;
  label: string;
  value: number;
  /** Small line under the number, e.g. "across 4 regions". */
  caption: string;
  tone: KpiTone;
  trend: { kind: KpiTrendKind; label: string };
}

export interface DisruptionFacets {
  severities: readonly Severity[];
  types: readonly DisruptionType[];
}

export interface DisruptionFeed {
  items: Disruption[];
  kpis: DisruptionKpi[];
  facets: DisruptionFacets;
  methodology: Methodology;
  /** ISO timestamp of the newest data in the feed. */
  updatedAt: string;
}

export interface DisruptionFilters {
  severity: "All" | Severity;
  type: "All" | DisruptionType;
}

export const NO_FILTERS: DisruptionFilters = { severity: "All", type: "All" };

const DAY = 86_400_000;

const severityRank = (s: Severity) => SEVERITIES.indexOf(s);

/** Open events first, most severe first, then the ones ending soonest; resolved events last. */
export function sortDisruptions(items: readonly Disruption[]): Disruption[] {
  return [...items].sort((a, b) => {
    const resolved = Number(a.status === "Resolved") - Number(b.status === "Resolved");
    return resolved || severityRank(a.severity) - severityRank(b.severity) || a.daysLeft - b.daysLeft || a.facility.localeCompare(b.facility);
  });
}

export function filterDisruptions(items: readonly Disruption[], { severity, type }: DisruptionFilters): Disruption[] {
  return items.filter((d) => (severity === "All" || d.severity === severity) && (type === "All" || d.type === type));
}

export function hasActiveFilters(filters: DisruptionFilters): boolean {
  return filters.severity !== NO_FILTERS.severity || filters.type !== NO_FILTERS.type;
}

const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

function countTrend(value: number, previous: number): DisruptionKpi["trend"] {
  const delta = value - previous;
  if (delta > 0) return { kind: "up", label: `+${delta}` };
  if (delta < 0) return { kind: "down", label: `−${Math.abs(delta)}` };
  return { kind: "flat", label: "steady" };
}

/**
 * The four headline tiles. Critical, high and planned count open events only (a resolved turnaround is no longer a
 * disruption); `baseline` holds last week's counts for the trend chips.
 */
export function buildKpis(items: readonly Disruption[], baseline: { active: number; critical: number; high: number }): DisruptionKpi[] {
  const open = items.filter((d) => d.status !== "Resolved");
  const active = items.filter((d) => d.status === "Active");
  const critical = open.filter((d) => d.severity === "Critical").length;
  const high = open.filter((d) => d.severity === "High").length;
  const planned = open.filter((d) => d.type === "Planned");
  const delayedPlanned = planned.filter((d) => d.status === "Delayed").length;
  const regions = new Set(active.map((d) => d.region)).size;

  return [
    { id: "active", label: "Active events", value: active.length, caption: regions === 0 ? "none right now" : `across ${regions} ${plural(regions, "region", "regions")}`, tone: "brand", trend: countTrend(active.length, baseline.active) },
    { id: "critical", label: "Critical", value: critical, caption: plural(critical, "unplanned shutdown", "unplanned shutdowns"), tone: "critical", trend: countTrend(critical, baseline.critical) },
    { id: "high", label: "High severity", value: high, caption: plural(high, "major event", "major events"), tone: "high", trend: countTrend(high, baseline.high) },
    {
      id: "planned",
      label: "Planned maint.",
      value: planned.length,
      caption: plural(planned.length, "turnaround", "turnarounds"),
      tone: "planned",
      trend: delayedPlanned > 0 ? { kind: "warn", label: `${delayedPlanned} delayed` } : { kind: "ok", label: "on schedule" },
    },
  ];
}

export function buildDisruptionFeed(
  items: readonly Disruption[],
  methodology: Methodology,
  baseline: { active: number; critical: number; high: number },
): DisruptionFeed {
  const updatedAt = items.reduce((latest, d) => (d.updatedAt > latest ? d.updatedAt : latest), "");
  return {
    items: sortDisruptions(items),
    kpis: buildKpis(items, baseline),
    facets: { severities: SEVERITIES, types: DISRUPTION_TYPES },
    methodology,
    updatedAt,
  };
}

export interface RegionCluster {
  region: DisruptionRegion;
  count: number;
  ids: string[];
  /** Centre of the region's pins, in map units. */
  center: MapPoint;
  /** Bounding box of the region's pins, in map units. */
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

/** Groups events by region for the "Europe (4)" bubbles, positioned at the middle of their pins. */
export function clusterByRegion(items: readonly Disruption[]): RegionCluster[] {
  const groups = new Map<DisruptionRegion, { d: Disruption; p: MapPoint }[]>();
  for (const d of items) {
    const list = groups.get(d.region) ?? [];
    list.push({ d, p: projectLonLat(d.coords) });
    groups.set(d.region, list);
  }
  return [...groups].map(([region, list]) => {
    const xs = list.map((e) => e.p.x);
    const ys = list.map((e) => e.p.y);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    return {
      region,
      count: list.length,
      ids: list.map((e) => e.d.id),
      center: { x: (minX + maxX) / 2, y: (minY + maxY) / 2 },
      bounds: { minX, minY, maxX, maxY },
    };
  });
}

export interface DisruptionTiming {
  /** Whole days since the event started. */
  elapsed: number;
  remaining: number;
  total: number;
  /** 0..1, how far through the event is. */
  progress: number;
}

export function disruptionTiming(d: Pick<Disruption, "startedAt" | "daysLeft">, now = Date.now()): DisruptionTiming {
  const elapsed = Math.max(0, Math.floor((now - Date.parse(d.startedAt)) / DAY));
  const remaining = Math.max(0, d.daysLeft);
  const total = Math.max(1, elapsed + remaining);
  return { elapsed, remaining, total, progress: clamp(elapsed / total, 0, 1) };
}
