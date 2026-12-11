import { useCallback, useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ReferenceDot, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type TooltipProps } from 'recharts';
import { formatDate, formatPrice } from '@/features/product-graph/lib/format';
import type { ChartRow } from '@/features/product-graph/lib/chartRows';
import type { TimeWindow } from '@/features/product-graph/lib/priceWindow';
import { buildTimeTicks, formatTick, thinTicks, type TickUnit } from '@/features/product-graph/lib/timeTicks';
import { computeTightYAxis, computeYAxis, ticksBetween } from '@/features/product-graph/lib/yAxis';
import type { PointNote, PricePoint } from '@/features/product-graph/types';

/** Extra series entry: label + raw price points, to be merged with the primary rows by time key. */
export interface ExtraSeriesEntry {
  label: string;
  points: PricePoint[];
  /** Kept so the graph can be saved with all series. */
  productId?: string | number;
  locationId?: string | number;
}

interface PriceChartProps {
  rows: ChartRow[];
  window: TimeWindow;
  unit: string;
  seriesLabel?: string;
  extraSeries?: ExtraSeriesEntry[];
  /** Like the .NET dashboard: every series gets its own hidden y-axis, so each line fills the chart on its own scale. */
  independentScale?: boolean;
  /** Series switched off from the legend: 0 = the main series, n = extra series n. */
  hiddenSeries?: number[];
  /** The "Add Note" text: drawn as a labelled line at the top of the main series (the .NET YAxisAnnotation). */
  note?: string;
  /** Notes pinned to points of the lines (the .NET marker notes). */
  pointNotes?: PointNote[];
  /** Clicking a line's hover marker asks for a note on that point; without it the markers are not clickable. */
  onPointClick?: (series: number, x: number, y: number) => void;
  /** Clicking a pinned note removes it (as on .NET); without it notes are read-only. */
  onPointNoteClick?: (id: string) => void;
}

interface TickProps {
  x?: number;
  y?: number;
  payload?: { value: number };
  tickUnit: TickUnit;
  chartWidth: number;
}

const EDGE_ROOM = 28;
const LABEL_SLOT = 48;

/** Colors for extra series (index 0 = first extra, etc.). Primary uses `var(--dash-chart-line)`. */
const EXTRA_COLORS = ['#F97316', '#8B5CF6', '#10B981', '#EC4899', '#14B8A6', '#F59E0B', '#EF4444'];
export const extraColor = (idx: number) => EXTRA_COLORS[idx % EXTRA_COLORS.length];

function TimeTick({ x = 0, y = 0, payload, tickUnit, chartWidth }: TickProps) {
  if (!payload) return null;
  const { text, isYear } = formatTick(payload.value, tickUnit);
  const atEnd = x > chartWidth - EDGE_ROOM;
  return (
    <text
      x={atEnd ? chartWidth - 2 : x}
      y={y + 14}
      textAnchor={atEnd ? 'end' : 'middle'}
      fontSize={10}
      fontWeight={isYear ? 700 : 400}
      fill="var(--dash-chart-axis)"
    >
      {text}
    </text>
  );
}

/** One series line in the tooltip: colour dot + name on top, price and unit below, with a small "Forecast" tag when it is one. */
function TooltipEntry({ color, label, value, unit, isForecast }: { color: string; label: string; value: number; unit: string; isForecast: boolean }) {
  return (
    <div className="min-w-0">
      <p className="flex items-start gap-1.5 text-dash-tooltip-muted">
        <span aria-hidden className="mt-1 size-2 shrink-0 rounded-full" style={{ backgroundColor: color }} />
        <span className="min-w-0 break-words leading-snug">{label}</span>
      </p>
      <p className="mt-0.5 flex flex-wrap items-baseline gap-x-1.5 pl-3.5">
        <span className="text-sm font-semibold tabular-nums" style={{ color }}>
          {formatPrice(value)}
        </span>
        <span className="text-dash-tooltip-muted">{unit}</span>
        {isForecast && <span className="rounded bg-dash-tooltip-tag px-1.5 py-px text-[10px] font-medium text-dash-tooltip-text">Forecast</span>}
      </p>
    </div>
  );
}

const NET_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 1717200000000 -> "01/Jun/2024" (the .NET dashboard tooltip format). */
const netDate = (ts: number) => {
  const d = new Date(ts);
  return `${String(d.getUTCDate()).padStart(2, '0')}/${NET_MONTHS[d.getUTCMonth()]}/${d.getUTCFullYear()}`;
};

/** Light card like the .NET (ApexCharts) tooltip: grey date header, then "● Series name: value" per series. */
function NetTooltip({ row, seriesLabel, extraLabels, hidden = [] }: { row: Record<string, unknown>; seriesLabel: string; extraLabels: string[]; hidden?: number[] }) {
  const entries: { color: string; label: string; value: number }[] = [];
  const own = (row.value ?? row.forecast) as number | undefined;
  if (own != null && !hidden.includes(0)) entries.push({ color: 'var(--dash-chart-line)', label: seriesLabel, value: own });
  extraLabels.forEach((label, idx) => {
    const val = (row[`v${idx + 1}`] ?? row[`f${idx + 1}`]) as number | undefined;
    if (val != null && !hidden.includes(idx + 1)) entries.push({ color: extraColor(idx), label, value: val });
  });
  if (!entries.length) return null;
  return (
    <div className="pointer-events-none w-max max-w-[22rem] overflow-hidden rounded border border-gray-200 bg-white text-xs text-gray-800 shadow-lg">
      <p className="border-b border-gray-200 bg-gray-100 px-3 py-1.5">{netDate(row.t as number)}</p>
      <div className="flex flex-col gap-1.5 px-3 py-2">
        {entries.map((e, i) => (
          <p key={i} className="flex items-center gap-2">
            <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ backgroundColor: e.color }} />
            <span className="break-words">{e.label}:</span>
            <span className="font-bold tabular-nums">{formatPrice(e.value)}</span>
          </p>
        ))}
      </div>
    </div>
  );
}

function PriceTooltip({ active, payload, unit, seriesLabel, extraLabels, netStyle = false, hidden, fill }: TooltipProps<number, string> & { unit: string; seriesLabel: string; extraLabels: string[]; netStyle?: boolean; hidden?: number[]; fill: (row: Record<string, unknown>) => Record<string, unknown> }) {
  const hovered = payload?.[0]?.payload as Record<string, unknown> | undefined;
  if (!active || !hovered) return null;
  // Series do not share dates: show every series' nearest value at the hovered date, not just the ones that have a point on it.
  const row = fill(hovered);
  if (netStyle) return <NetTooltip row={row} seriesLabel={seriesLabel} extraLabels={extraLabels} hidden={hidden} />;
  const t = row.t as number;
  const all = row.all as number;
  const isForecast = row.value === undefined;
  return (
    <div style={{ boxShadow: 'var(--dash-tooltip-shadow)' }} className="pointer-events-none flex w-56 flex-col gap-2 rounded-md border border-dash-tooltip-border bg-dash-tooltip-bg px-3 py-2.5 text-caption text-dash-tooltip-text">
      <p className="border-b border-dash-tooltip-border pb-1.5 font-medium text-dash-tooltip-text">{formatDate(t)}</p>
      {all != null && <TooltipEntry color="var(--dash-tooltip-accent)" label={seriesLabel} value={all} unit={unit} isForecast={isForecast} />}
      {extraLabels.map((label, idx) => {
        const n = idx + 1;
        const val = (row[`v${n}`] ?? row[`f${n}`]) as number | undefined;
        if (val == null) return null;
        return <TooltipEntry key={n} color={extraColor(idx)} label={label} value={val} unit={unit} isForecast={row[`v${n}`] == null} />;
      })}
    </div>
  );
}

export function PriceChart({ rows, window, unit, seriesLabel = '', extraSeries = [], independentScale = false, hiddenSeries = [], note = '', pointNotes = [], onPointClick, onPointNoteClick }: PriceChartProps) {
  const [width, setWidth] = useState(720);

  const { ticks, tickUnit } = useMemo(() => {
    const built = buildTimeTicks(window.from, window.to);
    return { ticks: thinTicks(built.ticks, Math.max(2, Math.floor(width / LABEL_SLOT))), tickUnit: built.unit };
  }, [window.from, window.to, width]);

  // Merge extra series data into the primary rows by timestamp for Recharts
  // Per series, its points sorted by date, so the tooltip can read the value nearest to the hovered date for every line.
  const seriesPoints = useMemo(() => {
    const main = rows
      .map((r) => ({ t: r.t, v: (r.value ?? r.forecast) as number | undefined, forecast: r.value == null }))
      .filter((p): p is { t: number; v: number; forecast: boolean } => p.v != null)
      .sort((a, b) => a.t - b.t);
    const extras = extraSeries.map((s) =>
      s.points
        .map((p) => ({ t: Date.parse(p.date), v: p.value, forecast: !!p.forecast }))
        .filter((p) => Number.isFinite(p.t) && Number.isFinite(p.v))
        .sort((a, b) => a.t - b.t),
    );
    return [main, ...extras];
  }, [rows, extraSeries]);

  const fillRow = useCallback(
    (row: Record<string, unknown>): Record<string, unknown> => {
      const t = row.t as number;
      const out: Record<string, unknown> = { ...row };
      seriesPoints.forEach((points, index) => {
        const valueKey = index === 0 ? 'value' : `v${index}`;
        const forecastKey = index === 0 ? 'forecast' : `f${index}`;
        if (out[valueKey] != null || out[forecastKey] != null || !points.length) return;
        // Only inside the series' own date range (a series that has ended or not begun shows nothing there).
        if (t < points[0].t || t > points[points.length - 1].t) return;
        let lo = 0;
        let hi = points.length - 1;
        while (lo < hi) {
          const mid = (lo + hi) >> 1;
          if (points[mid].t < t) lo = mid + 1;
          else hi = mid;
        }
        const after = points[lo];
        const before = points[Math.max(0, lo - 1)];
        const nearest = Math.abs(after.t - t) < Math.abs(t - before.t) ? after : before;
        out[nearest.forecast ? forecastKey : valueKey] = nearest.v;
      });
      return out;
    },
    [seriesPoints],
  );

  const mergedData = useMemo((): Record<string, unknown>[] => {
    if (!extraSeries.length) return rows as unknown as Record<string, unknown>[];

    const byTime = new Map<number, Record<string, unknown>>();
    rows.forEach((row) => byTime.set(row.t, { ...row }));

    extraSeries.forEach((series, idx) => {
      const n = idx + 1;
      const sorted = [...series.points].sort((a, b) => a.date.localeCompare(b.date));
      const lastActualIdx = sorted.map((p) => !p.forecast).lastIndexOf(true);

      sorted.forEach((pt, ptIdx) => {
        const t = Date.parse(pt.date);
        const existing = byTime.get(t) ?? { t, all: pt.value };
        // Bridge: last actual point also carries a forecast key so the dashed line starts there
        if (!pt.forecast) {
          (existing as Record<string, unknown>)[`v${n}`] = pt.value;
          if (ptIdx === lastActualIdx && lastActualIdx < sorted.length - 1) {
            (existing as Record<string, unknown>)[`f${n}`] = pt.value;
          }
        } else {
          (existing as Record<string, unknown>)[`f${n}`] = pt.value;
        }
        // `a${n}` = all values for this extra series (used for y-axis domain)
        (existing as Record<string, unknown>)[`a${n}`] = pt.value;
        byTime.set(t, existing as Record<string, unknown>);
      });
    });

    return Array.from(byTime.values()).sort((a, b) => (a.t as number) - (b.t as number));
  }, [rows, extraSeries]);

  const yScale = useMemo(() => {
    const allValues: number[] = [];
    mergedData.forEach((row) => {
      const t = row.t as number;
      if (t < window.from || t > window.to) return;
      // independentScale: rows that exist only for another series carry `all` too; they must not stretch this axis.
      if (row.all != null && (!independentScale || row.value != null || row.forecast != null)) allValues.push(row.all as number);
      if (independentScale) return;
      extraSeries.forEach((_, idx) => {
        const val = row[`a${idx + 1}`] as number | undefined;
        if (val != null) allValues.push(val);
      });
    });
    // Own-scale (.NET-style) charts fit the axis tightly to the visible values, like ApexCharts does.
    const scale = independentScale ? computeTightYAxis : computeYAxis;
    const { domain, step } = allValues.length
      ? scale(Math.min(...allValues), Math.max(...allValues))
      : { domain: [0, 100] as [number, number], step: 25 };
    return { domain, ticks: ticksBetween(domain[0], domain[1], step) };
  }, [mergedData, window.from, window.to, extraSeries, independentScale]);

  // Hover marker of a line. With `onPointClick` it is a button: clicking it asks for a note on that point (the .NET markerClick).
  const activeDot = (series: number, dataKey: string) =>
    onPointClick
      ? (props: { cx?: number; cy?: number; payload?: Record<string, unknown> }) => {
          const { cx, cy, payload } = props;
          const value = payload?.[dataKey];
          if (cx == null || cy == null || typeof value !== 'number') return <g />;
          return (
            <g
              style={{ cursor: 'pointer' }}
              onClick={(event) => {
                event.stopPropagation();
                onPointClick(series, payload!.t as number, value);
              }}
            >
              <title>Click to add a note on this point</title>
              <circle cx={cx} cy={cy} r={10} fill="transparent" />
              <circle cx={cx} cy={cy} r={4} fill={series === 0 ? 'var(--dash-chart-line)' : extraColor(series - 1)} stroke="var(--dash-surface)" strokeWidth={2} />
            </g>
          );
        }
      : { r: 4, stroke: 'var(--dash-surface)', strokeWidth: 2 };

  // A pinned note is drawn at the line's real value for that date (the saved y is rounded, like .NET stores it).
  const placedNotes = useMemo(() => {
    const byTime = new Map(mergedData.map((row) => [row.t as number, row]));
    return pointNotes
      .filter((n) => !hiddenSeries.includes(n.series) && n.series <= extraSeries.length && n.x >= window.from && n.x <= window.to)
      .map((n) => {
        const row = byTime.get(n.x);
        const actual = row ? (n.series === 0 ? (row.value ?? row.forecast) : (row[`v${n.series}`] ?? row[`f${n.series}`])) : undefined;
        return { ...n, y: typeof actual === 'number' ? actual : n.y };
      });
  }, [pointNotes, hiddenSeries, extraSeries.length, mergedData, window.from, window.to]);

  // .NET puts the note at the highest price of the series; here it is the highest price in view, so the note never falls off the chart.
  const noteY = useMemo(() => {
    if (!note) return null;
    let top: number | null = null;
    mergedData.forEach((row) => {
      const t = row.t as number;
      if (t < window.from || t > window.to) return;
      for (const key of ['value', 'forecast'] as const) {
        const v = row[key] as number | undefined;
        if (v != null && (top == null || v > top)) top = v;
      }
    });
    return top;
  }, [note, mergedData, window.from, window.to]);

  // independentScale: one hidden axis per extra series, scaled to that series' own values (same as the .NET dashboard).
  const extraScales = useMemo(() => {
    if (!independentScale) return [] as { domain: [number, number]; ticks: number[] }[];
    return extraSeries.map((_, idx) => {
      const vals: number[] = [];
      mergedData.forEach((row) => {
        const t = row.t as number;
        const v = row[`a${idx + 1}`] as number | undefined;
        if (v != null && t >= window.from && t <= window.to) vals.push(v);
      });
      const { domain, step } = vals.length ? computeTightYAxis(Math.min(...vals), Math.max(...vals)) : { domain: [0, 100] as [number, number], step: 25 };
      return { domain, ticks: ticksBetween(domain[0], domain[1], step) };
    });
  }, [independentScale, extraSeries, mergedData, window.from, window.to]);

  // Wide enough for the longest tick label (10px font, about 6px a character) plus the 10px tick margin,
  // so values like "4,000.00" or "12,500.00" are not cut off on the left.
  const yAxisWidth = Math.max(56, Math.max(...yScale.ticks.map((v) => formatPrice(v).length), 0) * 6 + 16);

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%" onResize={(nextWidth) => setWidth(nextWidth)}>
        <LineChart data={mergedData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="var(--dash-chart-grid)" />
          <XAxis
            dataKey="t"
            type="number"
            scale="time"
            domain={[window.from, window.to]}
            ticks={ticks}
            interval={0}
            allowDataOverflow
            tickLine={false}
            axisLine={false}
            height={28}
            tick={<TimeTick tickUnit={tickUnit} chartWidth={width} />}
          />
          <YAxis
            domain={yScale.domain}
            ticks={yScale.ticks}
            allowDataOverflow
            tickLine={false}
            axisLine={false}
            width={yAxisWidth}
            tickMargin={10}
            tickFormatter={formatPrice}
            tick={{ fontSize: 10, fill: 'var(--dash-chart-axis)' }}
          />
          <Tooltip offset={16} allowEscapeViewBox={{ x: false, y: true }} wrapperStyle={{ pointerEvents: 'none', zIndex: 20 }} content={<PriceTooltip unit={unit} seriesLabel={seriesLabel} extraLabels={extraSeries.map((s) => s.label)} netStyle={independentScale} hidden={hiddenSeries} fill={fillRow} />} cursor={{ stroke: 'var(--dash-chart-axis)', strokeDasharray: '3 3' }} isAnimationActive={false} />
          {independentScale && extraSeries.map((_, idx) => (
            <YAxis key={`y${idx + 1}`} yAxisId={`e${idx + 1}`} hide domain={extraScales[idx]?.domain} allowDataOverflow />
          ))}
          {/* Primary series — connectNulls so extra-series rows between primary timestamps don't break the line */}
          <Line dataKey="value" hide={hiddenSeries.includes(0)} type="linear" stroke="var(--dash-chart-line)" strokeWidth={2} dot={false} connectNulls activeDot={activeDot(0, 'value')} isAnimationActive={false} />
          <Line dataKey="forecast" hide={hiddenSeries.includes(0)} type="linear" stroke="var(--dash-chart-line)" strokeWidth={2} strokeDasharray="4 3" dot={false} connectNulls activeDot={activeDot(0, 'forecast')} isAnimationActive={false} />
          {/* Extra series */}
          {extraSeries.map((_, idx) => {
            const n = idx + 1;
            const color = extraColor(idx);
            return [
              <Line key={`v${n}`} {...(independentScale ? { yAxisId: `e${n}` } : {})} hide={hiddenSeries.includes(n)} dataKey={`v${n}`} type="linear" stroke={color} strokeWidth={2} dot={false} connectNulls activeDot={activeDot(n, `v${n}`)} isAnimationActive={false} />,
              <Line key={`f${n}`} {...(independentScale ? { yAxisId: `e${n}` } : {})} hide={hiddenSeries.includes(n)} dataKey={`f${n}`} type="linear" stroke={color} strokeWidth={2} strokeDasharray="4 3" dot={false} connectNulls activeDot={activeDot(n, `f${n}`)} isAnimationActive={false} />,
            ];
          })}
          {placedNotes.map((n) => {
            const color = n.series === 0 ? 'var(--dash-chart-line)' : extraColor(n.series - 1);
            const label = n.text.length > 40 ? `${n.text.slice(0, 39)}…` : n.text;
            const boxWidth = label.length * 6 + 14;
            return (
              <ReferenceDot
                key={n.id}
                x={n.x}
                y={n.y}
                {...(independentScale && n.series > 0 ? { yAxisId: `e${n.series}` } : {})}
                ifOverflow="hidden"
                shape={(props: { cx?: number; cy?: number }) => {
                  const { cx = 0, cy = 0 } = props;
                  return (
                    <g
                      style={{ cursor: onPointNoteClick ? 'pointer' : 'default' }}
                      onClick={onPointNoteClick ? () => onPointNoteClick(n.id) : undefined}
                    >
                      <title>{onPointNoteClick ? `${n.text} (click to remove)` : n.text}</title>
                      <line x1={cx} y1={cy} x2={cx} y2={cy - 14} stroke={color} />
                      <rect x={cx - boxWidth / 2} y={cy - 34} width={boxWidth} height={20} rx={3} fill="var(--dash-surface)" stroke={color} />
                      <text x={cx} y={cy - 20} textAnchor="middle" fontSize={11} fill="var(--dash-ink)">
                        {label}
                      </text>
                      <circle cx={cx} cy={cy} r={4} fill={color} stroke="var(--dash-surface)" strokeWidth={2} />
                    </g>
                  );
                }}
              />
            );
          })}
          {note && noteY != null && (
            <ReferenceLine
              y={noteY}
              stroke="var(--dash-chart-axis)"
              strokeDasharray="4 4"
              ifOverflow="extendDomain"
              label={{ value: note, position: 'insideTopRight', fill: 'var(--dash-ink)', fontSize: 11 }}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
