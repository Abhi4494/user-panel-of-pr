import * as React from "react";
import { TrendingDown, TrendingUp } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * TrendIndicator — signed up/down delta with a directional arrow.
 * Up = success token + TrendingUp; down = destructive token + TrendingDown.
 * `value` is the pre-formatted string (e.g. "+2.4%").
 */
export interface TrendIndicatorProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  direction: "up" | "down";
  value: React.ReactNode;
  className?: string;
}

const TrendIndicator = React.forwardRef<HTMLSpanElement, TrendIndicatorProps>(
  ({ direction, value, className, ...props }, ref) => {
    const isUp = direction === "up";
    const Icon = isUp ? TrendingUp : TrendingDown;

    return (
      <span
        ref={ref}
        className={cn(
          "inline-flex items-center gap-1 text-xs font-medium leading-none [&_svg]:size-4 [&_svg]:shrink-0",
          isUp ? "text-success" : "text-destructive",
          className
        )}
        {...props}
      >
        <Icon aria-hidden="true" />
        {value}
      </span>
    );
  }
);
TrendIndicator.displayName = "TrendIndicator";

export { TrendIndicator };
