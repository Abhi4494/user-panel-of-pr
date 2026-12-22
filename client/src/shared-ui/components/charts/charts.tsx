import * as React from "react";
import {
  ResponsiveContainer,
  BarChart as RBarChart,
  Bar,
  LineChart as RLineChart,
  Line,
  AreaChart as RAreaChart,
  Area,
  PieChart as RPieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  type TooltipProps,
} from "recharts";

import { cn } from "@/shared-ui/lib/utils";
import { chartColors } from "./colors";

/**
 * Brand recharts wrappers — match the procure360 chart recipe (client-approved):
 * CSS-var axes/grid, custom card tooltip, the stable 10-colour palette, dot r4 /
 * activeDot r6 lines, gradient areas, donut with a custom centered legend.
 */

type Datum = Record<string, string | number>;

const axisProps = {
  tick: { fill: "hsl(var(--muted-foreground))", fontSize: 12 },
  tickLine: false as const,
  axisLine: false as const,
  stroke: "hsl(var(--muted-foreground))",
};

/** procure360 tooltip: rounded-lg border bg-card p-3 shadow-lg, text-sm. */
function ChartTooltip({ active, payload, label }: TooltipProps<number, string>) {
  if (!active || !payload || payload.length === 0) return null;
  return (
    <div className="rounded-lg border border-border bg-card p-3 shadow-lg">
      {label != null && (
        <p className="mb-1 text-sm font-medium text-foreground">{String(label)}</p>
      )}
      {payload.map((entry, i) => (
        <p key={i} className="text-sm" style={{ color: entry.color }}>
          <span className="text-muted-foreground">{entry.name}: </span>
          {typeof entry.value === "number" ? entry.value.toLocaleString() : entry.value}
        </p>
      ))}
    </div>
  );
}

function useColors(colors?: readonly string[]) {
  return colors && colors.length > 0 ? colors : chartColors;
}

export interface CartesianChartProps {
  data: Datum[];
  index: string;
  categories: string[];
  colors?: readonly string[];
  height?: number;
  stacked?: boolean;
  showGrid?: boolean;
  showLegend?: boolean;
  className?: string;
}

export const BarChart = React.forwardRef<HTMLDivElement, CartesianChartProps>(
  ({ data, index, categories, colors, height = 320, stacked, showGrid = true, className }, ref) => {
    const palette = useColors(colors);
    return (
      <div ref={ref} className={cn("w-full", className)} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RBarChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />}
            <XAxis dataKey={index} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip cursor={{ fill: "hsl(var(--muted) / 0.4)" }} content={<ChartTooltip />} />
            {categories.map((c, i) => (
              <Bar key={c} dataKey={c} stackId={stacked ? "a" : undefined} fill={palette[i % palette.length]} radius={stacked ? 0 : [4, 4, 0, 0]} maxBarSize={36} />
            ))}
          </RBarChart>
        </ResponsiveContainer>
      </div>
    );
  }
);
BarChart.displayName = "BarChart";

export const LineChart = React.forwardRef<HTMLDivElement, CartesianChartProps>(
  ({ data, index, categories, colors, height = 320, showGrid = true, className }, ref) => {
    const palette = useColors(colors);
    return (
      <div ref={ref} className={cn("w-full", className)} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RLineChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />}
            <XAxis dataKey={index} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip content={<ChartTooltip />} />
            {categories.map((c, i) => {
              const color = palette[i % palette.length];
              return (
                <Line key={c} type="monotone" dataKey={c} stroke={color} strokeWidth={2} dot={{ fill: color, r: 4 }} activeDot={{ r: 6 }} />
              );
            })}
          </RLineChart>
        </ResponsiveContainer>
      </div>
    );
  }
);
LineChart.displayName = "LineChart";

export const AreaChart = React.forwardRef<HTMLDivElement, CartesianChartProps>(
  ({ data, index, categories, colors, height = 320, stacked, showGrid = true, className }, ref) => {
    const palette = useColors(colors);
    return (
      <div ref={ref} className={cn("w-full", className)} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RAreaChart data={data} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
            <defs>
              {categories.map((c, i) => (
                <linearGradient key={c} id={`pr-area-${c}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={palette[i % palette.length]} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={palette[i % palette.length]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            {showGrid && <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />}
            <XAxis dataKey={index} {...axisProps} />
            <YAxis {...axisProps} />
            <Tooltip content={<ChartTooltip />} />
            {categories.map((c, i) => (
              <Area key={c} type="monotone" dataKey={c} stackId={stacked ? "a" : undefined} stroke={palette[i % palette.length]} strokeWidth={2} fill={`url(#pr-area-${c})`} />
            ))}
          </RAreaChart>
        </ResponsiveContainer>
      </div>
    );
  }
);
AreaChart.displayName = "AreaChart";

export interface DonutChartProps {
  data: { name: string; value: number; color?: string }[];
  colors?: readonly string[];
  height?: number;
  /** Render as a full pie (no inner hole). */
  pie?: boolean;
  showLegend?: boolean;
  className?: string;
}

export const DonutChart = React.forwardRef<HTMLDivElement, DonutChartProps>(
  ({ data, colors, height = 320, pie, showLegend = true, className }, ref) => {
    const palette = useColors(colors);
    const colorFor = (i: number, entry: { color?: string }) => entry.color ?? palette[i % palette.length];
    return (
      <div ref={ref} className={cn("flex w-full flex-col", className)} style={{ height }}>
        <div className="min-h-0 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <RPieChart>
              <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={pie ? 0 : "58%"}
                outerRadius="82%"
                paddingAngle={pie ? 0 : 2}
                stroke="#FFFFFF"
                strokeWidth={2}
              >
                {data.map((entry, i) => (
                  <Cell key={i} fill={colorFor(i, entry)} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </RPieChart>
          </ResponsiveContainer>
        </div>
        {showLegend && (
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 pt-2">
            {data.map((entry, i) => (
              <span key={i} className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: colorFor(i, entry) }} />
                <span className="text-xs text-muted-foreground">{entry.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    );
  }
);
DonutChart.displayName = "DonutChart";

export interface SparklineProps {
  data: number[];
  tone?: "brand" | "success" | "error";
  height?: number;
  className?: string;
}

const sparkStroke: Record<NonNullable<SparklineProps["tone"]>, string> = {
  brand: "#7847DC",
  success: "#10B981",
  error: "#EF4444",
};

export const Sparkline = React.forwardRef<HTMLDivElement, SparklineProps>(
  ({ data, tone = "brand", height = 40, className }, ref) => {
    const chartData = data.map((v, i) => ({ i, v }));
    return (
      <div ref={ref} className={cn("w-full", className)} style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RLineChart data={chartData} margin={{ top: 4, right: 2, left: 2, bottom: 4 }}>
            <Line type="monotone" dataKey="v" stroke={sparkStroke[tone]} strokeWidth={2} dot={false} />
          </RLineChart>
        </ResponsiveContainer>
      </div>
    );
  }
);
Sparkline.displayName = "Sparkline";
