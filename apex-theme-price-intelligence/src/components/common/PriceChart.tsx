import { CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { SeriesPoint } from "@/data/series";
import { formatPrice } from "@/lib/format";

export interface ChartSeries {
  key: string;
  name: string;
  color: string;
  points: SeriesPoint[];
}

interface PriceChartProps {
  series: ChartSeries[];
  height?: number;
}

const compactTick = (v: number) => `$${Math.round(v).toLocaleString("en-US")}`;

/** Historical (solid) + forecast (dashed) lines. Multiple series share the same x axis (Compare / cost breakdown). */
export function PriceChart({ series, height = 320 }: PriceChartProps) {
  const labels = series[0]?.points.map((p) => p.label) ?? [];
  const rows = labels.map((label, i) => {
    const row: Record<string, string | number | undefined> = { label };
    series.forEach((s) => {
      row[`${s.key}-h`] = s.points[i]?.historical;
      row[`${s.key}-f`] = s.points[i]?.forecast;
    });
    return row;
  });

  return (
    <div style={{ height }} role="img" aria-label="Price trend chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={rows} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#EEF0F4" vertical={false} />
          <XAxis dataKey="label" tickLine={false} axisLine={{ stroke: "#D1D5DB" }} tick={{ fontSize: 11, fill: "#6B7280" }} minTickGap={24} />
          <YAxis tickLine={false} axisLine={false} width={52} tick={{ fontSize: 11, fill: "#6B7280" }} tickFormatter={compactTick} domain={["auto", "auto"]} />
          <Tooltip
            cursor={{ stroke: "#C4B5FD", strokeDasharray: "3 3" }}
            contentStyle={{ background: "#111B4E", border: "none", borderRadius: 8, color: "#fff", fontSize: 12 }}
            labelStyle={{ color: "#C4B5FD", fontWeight: 600 }}
            itemStyle={{ color: "#fff" }}
            formatter={(value, name) => [formatPrice(Number(value)), String(name)]}
          />
          {series.map((s) => (
            <Line key={`${s.key}-h`} name={s.name} type="monotone" dataKey={`${s.key}-h`} stroke={s.color} strokeWidth={2} dot={false} connectNulls={false} activeDot={{ r: 4 }} />
          ))}
          {series.map((s) => (
            <Line key={`${s.key}-f`} name={`${s.name} (forecast)`} type="monotone" dataKey={`${s.key}-f`} stroke={s.color} strokeWidth={2} strokeDasharray="4 4" dot={false} connectNulls={false} activeDot={{ r: 4 }} />
          ))}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
