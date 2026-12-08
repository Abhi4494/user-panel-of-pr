import type { ChartRow } from '@/features/product-graph/lib/chartRows';
import type { Extent } from '@/features/product-graph/lib/priceWindow';

const WIDTH = 1000;
const HEIGHT = 100;
const TOP_PAD = 6;
/** Keeps the lowest value off the very bottom edge so a flat stretch at the minimum still reads as a line, not as the border. */
const BOTTOM_PAD = 8;
const MAX_POINTS = 600;

export interface NavigatorPaths {
  /** Outline of the actual (solid) part. */
  line: string;
  /** Outline of the forecast part, drawn dashed like the main chart; empty when there is no forecast. */
  forecastLine: string;
  /** Closed area under the whole series. */
  area: string;
}

/** SVG path data (in a 1000x100 box) for the navigator: the outline, its forecast tail and the closed area under it. */
export function buildNavigatorPaths(rows: ChartRow[], extent: Extent): NavigatorPaths {
  const stride = Math.max(1, Math.ceil(rows.length / MAX_POINTS));
  const sample = rows.filter((row, index) => index % stride === 0 || index === rows.length - 1 || row.forecast !== undefined);
  const finite = sample.filter((row) => Number.isFinite(row.all));
  if (finite.length < 2) return { line: '', forecastLine: '', area: '' };

  const values = finite.map((row) => row.all);
  const low = Math.min(...values);
  const span = Math.max(Math.max(...values) - low, 1e-9);
  const total = Math.max(extent.max - extent.min, 1);
  const point = (row: ChartRow) => {
    const x = ((row.t - extent.min) / total) * WIDTH;
    const y = HEIGHT - BOTTOM_PAD - ((row.all - low) / span) * (HEIGHT - TOP_PAD - BOTTOM_PAD);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  // The forecast tail starts at the last actual row (it also carries a `forecast` value, see toChartRows).
  const lastActual = finite.map((row) => row.value !== undefined).lastIndexOf(true);
  const actual = lastActual >= 0 && lastActual < finite.length - 1 ? finite.slice(0, lastActual + 1) : finite;
  const tail = lastActual >= 0 && lastActual < finite.length - 1 ? finite.slice(lastActual) : [];

  const all = `M${finite.map(point).join('L')}`;
  return {
    line: `M${actual.map(point).join('L')}`,
    forecastLine: tail.length > 1 ? `M${tail.map(point).join('L')}` : '',
    area: `${all}L${((finite[finite.length - 1].t - extent.min) / total) * WIDTH},${HEIGHT}L${((finite[0].t - extent.min) / total) * WIDTH},${HEIGHT}Z`,
  };
}

export interface NavigatorTick {
  time: number;
  label: string;
}

/** Year labels along the overview: every 1/2/5/10/20 years, whichever keeps it to about eight or fewer labels. */
export function buildNavigatorTicks(extent: Extent): NavigatorTick[] {
  const firstYear = new Date(extent.min).getUTCFullYear();
  const lastYear = new Date(extent.max).getUTCFullYear();
  const step = [1, 2, 5, 10, 20].find((candidate) => (lastYear - firstYear) / candidate <= 8) ?? 20;
  const ticks: NavigatorTick[] = [];
  for (let year = Math.ceil(firstYear / step) * step; year <= lastYear; year += step) {
    const time = Date.UTC(year, 0, 1);
    if (time >= extent.min && time <= extent.max) ticks.push({ time, label: String(year) });
  }
  return ticks;
}
