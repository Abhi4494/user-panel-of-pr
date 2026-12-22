import { Brush, CartesianGrid, ComposedChart, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SeriesPoint } from "@/features/price-intelligence/data/series";
import { formatMoney } from "@/features/price-intelligence/lib/format";

export interface ChartSeries {
  key: string;
  name: string;
  color: string;
  points: SeriesPoint[];
}

interface PriceChartProps {
  series: ChartSeries[];
  height?: number;
  /** Currency code of the prices ("usd"); drives the axis and tooltip symbols. */
  currency?: string;
  /** A range slider under the chart (drag its handles to zoom into part of the period). */
  brush?: boolean;
  /** With `brush`: the first point shown; the slider starts there and can be dragged back to the first point. */
  startIndex?: number;
}

/** Historical (solid) + forecast (dashed) lines. Multiple series share the same x axis (Compare / cost breakdown). */
export function PriceChart({ series, height = 320, currency = "usd", brush = false, startIndex = 0 }: PriceChartProps) {
  // Series may cover different dates (a saved graph mixes products): one row per date across all of them, oldest first.
  const dates = [...new Set(series.flatMap((s) => s.points.map((p) => p.date)))].sort();
  const labelOfDate = new Map(series.flatMap((s) => s.points.map((p) => [p.date, p.label] as const)));
  const labels = dates.map((d) => labelOfDate.get(d) ?? d);
  const lookups = series.map((s) => new Map(s.points.map((p) => [p.date, p])));
  const rows = dates.map((date, i) => {
    const row: Record<string, string | number | undefined> = { label: labels[i] };
    series.forEach((s, k) => {
      const point = lookups[k]!.get(date);
      row[`${s.key}-h`] = point?.historical;
      row[`${s.key}-f`] = point?.forecast;
    });
    row.__all = (row[`${series[0]?.key}-h`] as number | undefined) ?? (row[`${series[0]?.key}-f`] as number | undefined);
    return row;
  });

  return (
    <div style={{ height: brush ? height + 36 : height }} role="img" aria-label="Price trend chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart key={`${labels.length}-${labels[0]}-${labels[labels.length - 1]}-${startIndex}`} data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#EEF0F4" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#D1D5DB" }} tick={{ fontSize: 11, fill: "#6B7280" }} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} width={64} tick={{ fontSize: 11, fill: "#6B7280" }} tickFormatter={(v: number) => formatMoney(Number(v), currency, 0)} domain={["auto", "auto"]} />
          <Tooltip
            cursor={{ stroke: "#C4B5FD", strokeDasharray: "3 3" }}
            contentStyle={{ background: "#111B4E", border: "none", borderRadius: 8, color: "#fff", fontSize: 12 }}
            labelStyle={{ color: "#C4B5FD", fontWeight: 600 }}
            itemStyle={{ color: "#fff" }}
            formatter={(value, name) => [formatMoney(Number(value), currency), String(name)]}
          />
          {series.map((s) => (
            <Line key={`${s.key}-h`} name={s.name} type="monotone" dataKey={`${s.key}-h`} stroke={s.color} strokeWidth={2} dot={false} connectNulls activeDot={{ r: 4 }} />
          ))}
          {series.map((s) => (
            <Line key={`${s.key}-f`} name={`${s.name} (forecast)`} type="monotone" dataKey={`${s.key}-f`} stroke={s.color} strokeWidth={2} strokeDasharray="4 4" dot={false} connectNulls activeDot={{ r: 4 }} />
          ))}
          {brush && labels.length > 3 && (
            <Brush dataKey="label" height={28} startIndex={Math.min(startIndex, labels.length - 2)} endIndex={labels.length - 1} stroke="#7847DC" fill="#EDE9FE" travellerWidth={8}>
              <LineChart data={rows}>
                <Line dataKey="__all" stroke="#7847DC" strokeWidth={1} dot={false} isAnimationActive={false} />
              </LineChart>
            </Brush>
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
