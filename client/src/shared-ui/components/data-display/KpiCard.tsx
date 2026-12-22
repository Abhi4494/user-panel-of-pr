import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";
import { Card } from "@/shared-ui/components/ui/card";

/**
 * KpiCard — single metric on a card (brand-kit KPI tile). Composes the restored
 * Card. Label is uppercase/tracked muted xs; value is text-2xl/bold (tinted by
 * tone). Optional usage bar coloured by ratio: <70% primary, 70-90% warning,
 * >90% destructive — or success when tone is 'healthy'.
 */
export type KpiCardTone =
  | "default"
  | "success"
  | "warning"
  | "error"
  | "healthy";

export interface KpiCardProgress {
  value: number;
  max: number;
}

export interface KpiCardProps extends React.HTMLAttributes<HTMLDivElement> {
  label: React.ReactNode;
  value: React.ReactNode;
  tone?: KpiCardTone;
  progress?: KpiCardProgress;
  subLabel?: React.ReactNode;
  icon?: React.ReactNode;
}

const valueToneClass: Record<KpiCardTone, string> = {
  default: "text-foreground",
  success: "text-success",
  warning: "text-warning",
  error: "text-error",
  healthy: "text-success",
};

function fillToneClass(tone: KpiCardTone, ratio: number): string {
  if (tone === "healthy") return "bg-success";
  if (ratio >= 0.9) return "bg-destructive";
  if (ratio >= 0.7) return "bg-warning";
  return "bg-primary";
}

const KpiCard = React.forwardRef<HTMLDivElement, KpiCardProps>(
  (
    { label, value, tone = "default", progress, subLabel, icon, className, ...props },
    ref
  ) => {
    const ratio =
      progress && progress.max > 0
        ? Math.min(Math.max(progress.value / progress.max, 0), 1)
        : 0;

    return (
      <Card ref={ref} className={cn("rounded-xl p-6 transition-shadow hover:shadow-md", className)} {...props}>
        <div className="flex items-start justify-between gap-2">
          <p className="text-sm font-medium text-muted-foreground">{label}</p>
          {icon != null && (
            <span className="shrink-0 text-muted-foreground [&_svg]:size-5">
              {icon}
            </span>
          )}
        </div>
        <p className={cn("mt-1 text-2xl font-bold", valueToneClass[tone])}>
          {value}
        </p>
        {progress != null && (
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full transition-all",
                fillToneClass(tone, ratio)
              )}
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
        )}
        {subLabel != null && (
          <p className="mt-2 text-xs text-muted-foreground">{subLabel}</p>
        )}
      </Card>
    );
  }
);
KpiCard.displayName = "KpiCard";

export { KpiCard };
