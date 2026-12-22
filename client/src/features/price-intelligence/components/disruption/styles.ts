import type { DisruptionStatus, ScoreTone, Severity } from "@/features/price-intelligence/data/content";
import type { KpiTone, KpiTrendKind } from "@/features/price-intelligence/data/disruptions";

/*
 * Colours of the Live Disruption screens (Figma "Final Flow" > Market Disruptions). Tailwind only generates classes it
 * can read as whole strings, so every class below is written out in full instead of being assembled from parts.
 */

/** Severity colours: `pin` is the map pin, `pill`/`dot` the badges, `bar`/`text` the duration bar on the map card. */
export const SEVERITY_STYLE: Record<Severity, { pin: string; pill: string; dot: string; bar: string; text: string }> = {
  Critical: { pin: "#EF4444", pill: "bg-red-100 text-red-800", dot: "bg-red-500", bar: "from-red-400 to-red-500", text: "text-red-800" },
  High: { pin: "#F97316", pill: "bg-orange-100 text-orange-800", dot: "bg-orange-500", bar: "from-orange-400 to-orange-500", text: "text-orange-800" },
  Medium: { pin: "#F59E0B", pill: "bg-amber-100 text-amber-800", dot: "bg-amber-500", bar: "from-amber-400 to-amber-500", text: "text-amber-800" },
  Low: { pin: "#22C55E", pill: "bg-green-100 text-green-800", dot: "bg-green-500", bar: "from-green-400 to-green-500", text: "text-green-800" },
};

export const STATUS_STYLE: Record<DisruptionStatus, { pill: string; dot: string; label: string }> = {
  Active: { pill: "bg-emerald-100 text-emerald-700", dot: "bg-emerald-500", label: "Live" },
  Delayed: { pill: "bg-amber-100 text-amber-700", dot: "bg-amber-500", label: "Delayed" },
  Resolved: { pill: "bg-slate-100 text-slate-600", dot: "bg-slate-400", label: "Resolved" },
};

/** Score steps and impact levels in the methodology dialog. */
export const TONE_STYLE: Record<ScoreTone, { dot: string; text: string }> = {
  red: { dot: "bg-[#ef4444]", text: "text-[#ef4444]" },
  amber: { dot: "bg-[#d97706]", text: "text-[#d97706]" },
  green: { dot: "bg-[#23bc85]", text: "text-[#23bc85]" },
};

/** KPI tile colours: the card, its small caps label and the colour of an upward trend chip. */
export const KPI_STYLE: Record<KpiTone, { card: string; label: string; up: string }> = {
  brand: {
    card: "border-[#6d5bff2e] bg-[linear-gradient(153deg,#f4f2ff_0%,#ffffff_74%)] shadow-[0_1px_2px_#0000000a,0_4px_12px_-2px_#6d5bff1a]",
    label: "text-[#6d5bff]",
    up: "bg-[#eef2ff] text-[#4338ca]",
  },
  critical: {
    card: "border-[#e11d482e] bg-[linear-gradient(153deg,#fff1f2_0%,#ffffff_74%)] shadow-[0_1px_2px_#0000000a,0_4px_12px_-2px_#e11d481a]",
    label: "text-[#e11d48]",
    up: "bg-[#fee2e2] text-[#b91c1c]",
  },
  high: {
    card: "border-[#f59e0b2e] bg-[linear-gradient(153deg,#fff7ed_0%,#ffffff_74%)] shadow-[0_1px_2px_#0000000a,0_4px_12px_-2px_#f59e0b1a]",
    label: "text-[#f59e0b]",
    up: "bg-[#fef3c7] text-[#b45309]",
  },
  planned: {
    card: "border-[#3b82f62e] bg-[linear-gradient(153deg,#eff6ff_0%,#ffffff_74%)] shadow-[0_1px_2px_#0000000a,0_4px_12px_-2px_#3b82f61a]",
    label: "text-[#3b82f6]",
    up: "bg-[#dbeafe] text-[#1d4ed8]",
  },
};

/** Glyph and colour of a KPI trend chip; "up" takes its colour from the tile (`KPI_STYLE[tone].up`). */
export const TREND_STYLE: Record<KpiTrendKind, { glyph: string; chip: string | null }> = {
  up: { glyph: "↑", chip: null },
  down: { glyph: "↓", chip: "bg-[#dcfce7] text-[#15803d]" },
  flat: { glyph: "•", chip: "bg-[#f1f5f9] text-[#475569]" },
  ok: { glyph: "✓", chip: "bg-[#dcfce7] text-[#15803d]" },
  warn: { glyph: "!", chip: "bg-[#fef3c7] text-[#b45309]" },
};
