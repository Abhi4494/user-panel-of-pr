import * as React from "react";
import { type LucideIcon } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * StatCard — KPI tile matching the client-approved Procure 360 pattern (KPIGrid):
 * rounded-xl card, sentence-case muted label, big bold value, a colored change %
 * with a "vs last month" caption, and a tinted icon badge on the right.
 * Recolored to brand tokens.
 */
export type StatCardTone = "brand" | "success" | "warning" | "info" | "error";

export interface StatCardProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Label above the value (sentence case). */
  label: string;
  /** Main value. */
  value: string | number;
  /** Optional percent change (e.g. 12.5 or -3.2). */
  change?: number;
  /** Caption after the change %. Default "vs last month". */
  changeLabel?: string;
  /** Optional lucide icon shown in the tinted badge on the right. */
  icon?: LucideIcon;
  /** Icon badge tint. */
  tone?: StatCardTone;
}

const toneBadge: Record<StatCardTone, string> = {
  brand: "bg-brand-subtle text-brand",
  success: "bg-success-subtle text-success",
  warning: "bg-warning-subtle text-warning",
  info: "bg-info-subtle text-info",
  error: "bg-error-subtle text-error",
};

const StatCard = React.forwardRef<HTMLDivElement, StatCardProps>(
  (
    { className, label, value, change, changeLabel = "vs last month", icon: Icon, tone = "brand", ...props },
    ref
  ) => {
    const positive = change !== undefined && change >= 0;
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-xl border border-border bg-card p-6 transition-shadow hover:shadow-md",
          className
        )}
        {...props}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-2xl font-bold text-foreground">{value}</p>
            {change !== undefined && (
              <div className="mt-2 flex items-center gap-1">
                <span
                  className={cn(
                    "text-sm font-medium",
                    positive ? "text-success" : "text-error"
                  )}
                >
                  {positive ? "+" : ""}
                  {change}%
                </span>
                <span className="text-xs text-muted-foreground">{changeLabel}</span>
              </div>
            )}
          </div>
          {Icon && (
            <div className={cn("shrink-0 rounded-lg p-3", toneBadge[tone])}>
              <Icon className="h-5 w-5" />
            </div>
          )}
        </div>
      </div>
    );
  }
);
StatCard.displayName = "StatCard";

export { StatCard };
