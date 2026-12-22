import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";
import { InrityLogo } from "@/shared-ui/components/domain/InrityLogo";

export type Granularity = "M" | "Q" | "Y";

const PERIOD_OPTS: { value: Granularity; label: string }[] = [
  { value: "M", label: "M-o-M" },
  { value: "Q", label: "Q-o-Q" },
  { value: "Y", label: "Y-o-Y" },
];

export interface PeriodToggleProps {
  value: Granularity;
  onChange: (g: Granularity) => void;
  className?: string;
}

/**
 * PeriodToggle — MoM/QoQ/YoY segmented control (prop-controlled). Same look every
 * service uses. Bordered pill, active = primary fill.
 */
const PeriodToggle = React.forwardRef<HTMLDivElement, PeriodToggleProps>(
  ({ value, onChange, className }, ref) => (
    <div ref={ref} className={cn("inline-flex rounded-md border border-border bg-muted/60 p-0.5", className)}>
      {PERIOD_OPTS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={cn(
            "rounded px-2.5 py-1 text-[10px] font-semibold transition",
            value === opt.value
              ? "bg-primary text-primary-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          )}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
);
PeriodToggle.displayName = "PeriodToggle";

export interface MetricPanelHeaderProps {
  title: React.ReactNode;
  /** When set, renders the MoM/QoQ/YoY toggle under the title. */
  granularity?: Granularity;
  onGranularity?: (g: Granularity) => void;
  /** Show the Inrity AI logo top-right (default true). */
  showAi?: boolean;
  className?: string;
}

/**
 * MetricPanelHeader — the metric-card header used across dashboards: a small
 * (text-xs) title on the left and the Inrity AI logo on the right, with an
 * optional period toggle under the title. Mirrors procure360's MetricCardHeader.
 */
const MetricPanelHeader = React.forwardRef<HTMLDivElement, MetricPanelHeaderProps>(
  ({ title, granularity, onGranularity, showAi = true, className }, ref) => (
    <div ref={ref} className={cn("mb-2 shrink-0", className)}>
      <div className="flex items-center justify-between gap-2">
        <h3 className="truncate text-xs font-semibold text-foreground">{title}</h3>
        {showAi && <InrityLogo className="h-6 shrink-0" />}
      </div>
      {granularity && onGranularity && (
        <div className="mt-1.5">
          <PeriodToggle value={granularity} onChange={onGranularity} />
        </div>
      )}
    </div>
  )
);
MetricPanelHeader.displayName = "MetricPanelHeader";

export { MetricPanelHeader, PeriodToggle };
