export interface SeriesPoint {
  /** ISO month start. */
  date: string;
  /** "Jan 26" style axis label. */
  label: string;
  historical?: number;
  forecast?: number;
}

export type Range = "3M" | "6M" | "1Y" | "3Y" | "5Y" | "Max";
export const RANGES: Range[] = ["3M", "6M", "1Y", "3Y", "5Y", "Max"];
const RANGE_MONTHS: Record<Range, number> = { "3M": 3, "6M": 6, "1Y": 12, "3Y": 36, "5Y": 60, Max: 96 };

/** Deterministic PRNG (mulberry32) so mock charts are stable between renders and tests. */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Anchor "today" so the series never changes between renders. */
const ANCHOR = new Date(Date.UTC(2026, 7, 1)); // Aug 2026

function monthAt(offset: number): Date {
  return new Date(Date.UTC(ANCHOR.getUTCFullYear(), ANCHOR.getUTCMonth() + offset, 1));
}

/**
 * Build a monthly series ending at the anchor month, plus `forecastMonths` of forecast.
 * The forecast line starts at the last historical point so the two lines join.
 */
export function buildSeries(seedKey: string, basePrice: number, range: Range, forecastMonths = 4): SeriesPoint[] {
  const total = 96;
  const rand = rng(hashSeed(seedKey));
  const values: number[] = [];
  let v = basePrice * 0.78;
  for (let i = 0; i < total; i += 1) {
    const drift = (basePrice - v) * 0.035;
    v += drift + (rand() - 0.5) * basePrice * 0.035;
    values.push(v);
  }
  // Pin the last historical point to the current price.
  const shift = basePrice - (values[total - 1] ?? basePrice);
  const hist = values.map((x, i) => x + shift * (i / (total - 1)));

  const months = RANGE_MONTHS[range];
  const points: SeriesPoint[] = [];
  for (let i = total - months; i < total; i += 1) {
    const d = monthAt(i - (total - 1));
    points.push({ date: d.toISOString(), label: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`, historical: round(hist[i] ?? basePrice) });
  }
  const last = points[points.length - 1];
  if (last) last.forecast = last.historical;
  let f = basePrice;
  for (let i = 1; i <= forecastMonths; i += 1) {
    f += (rand() - 0.6) * basePrice * 0.04;
    const d = monthAt(i);
    points.push({ date: d.toISOString(), label: `${MONTHS[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(2)}`, forecast: round(f) });
  }
  return points;
}

/** Plain value series (no forecast) for sparklines. */
export function buildSparkline(seedKey: string, base: number, points = 12, trend = 0.1): number[] {
  const rand = rng(hashSeed(seedKey));
  let v = base * (1 - trend);
  return Array.from({ length: points }, (_, i) => {
    v += (base * (1 + trend) - v) * 0.12 + (rand() - 0.5) * base * 0.05;
    return round(v + (i === points - 1 ? 0 : 0));
  });
}

const round = (n: number) => Math.round(n * 100) / 100;
