import * as React from "react";
import { Lock } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Card } from "@/shared-ui/components/ui/card";
import { CategoryBadge } from "./CategoryBadge";
import { TrendIndicator } from "./TrendIndicator";

/**
 * CommodityCard — domain tile showing a commodity, its category, a headline
 * price/value and a trend delta. Composes the restored Card. The `locked`
 * variant dims the body and overlays a Lock + Upgrade affordance for gated
 * content.
 */
export interface CommodityCardTrend {
  direction: "up" | "down";
  value: React.ReactNode;
}

export interface CommodityCardProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onClick"> {
  name: React.ReactNode;
  category: React.ReactNode;
  value: React.ReactNode;
  trend?: CommodityCardTrend;
  locked?: boolean;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  className?: string;
}

const CommodityCard = React.forwardRef<HTMLDivElement, CommodityCardProps>(
  (
    { name, category, value, trend, locked = false, onClick, className, ...props },
    ref
  ) => {
    const interactive = onClick != null;

    return (
      <Card
        ref={ref}
        onClick={onClick}
        role={interactive ? "button" : undefined}
        tabIndex={interactive ? 0 : undefined}
        onKeyDown={
          interactive
            ? (event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onClick?.(
                    event as unknown as React.MouseEvent<HTMLDivElement>
                  );
                }
              }
            : undefined
        }
        className={cn(
          "relative flex flex-col justify-between p-6",
          interactive &&
            "cursor-pointer transition-colors hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className
        )}
        {...props}
      >
        <div className={cn(locked && "pointer-events-none opacity-40")}>
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-semibold text-foreground">{name}</p>
            <CategoryBadge label={category} />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <p className="text-2xl font-bold text-foreground">{value}</p>
            {trend != null && (
              <TrendIndicator direction={trend.direction} value={trend.value} />
            )}
          </div>
        </div>

        {locked && (
          <div className="absolute inset-0 grid place-items-center rounded-lg bg-background/80 backdrop-blur-[1px]">
            <div className="flex flex-col items-center gap-1.5">
              <Lock className="size-5 text-muted-foreground" aria-hidden="true" />
              <span className="text-xs font-semibold text-primary">Upgrade</span>
            </div>
          </div>
        )}
      </Card>
    );
  }
);
CommodityCard.displayName = "CommodityCard";

export { CommodityCard };
