import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * CategoryBadge — small domain pill for commodity category labels.
 * Uses the accent token pair so it reads as a neutral brand-tinted chip and
 * matches the library's badge sizing contract (text-xs, rounded-md control).
 */
export interface CategoryBadgeProps
  extends React.HTMLAttributes<HTMLSpanElement> {
  label: React.ReactNode;
  className?: string;
}

const CategoryBadge = React.forwardRef<HTMLSpanElement, CategoryBadgeProps>(
  ({ label, className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        "inline-flex items-center rounded-md bg-accent px-2 py-0.5 text-xs font-medium leading-none text-accent-foreground",
        className
      )}
      {...props}
    >
      {label}
    </span>
  )
);
CategoryBadge.displayName = "CategoryBadge";

export { CategoryBadge };
