import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

const Skeleton = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("animate-pulse rounded-md bg-muted", className)}
      role="status"
      aria-busy="true"
      {...props}
    />
  );
});
Skeleton.displayName = "Skeleton";

export { Skeleton };
