import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

export interface LoadingProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Size of the spinner: "sm" (16px), "default" (24px), "lg" (40px) */
  size?: "sm" | "default" | "lg";
}

const sizeMap = {
  sm: "h-4 w-4",
  default: "h-6 w-6",
  lg: "h-10 w-10",
} as const;

const Loading = React.forwardRef<HTMLDivElement, LoadingProps>(
  ({ className, size = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex items-center justify-center", className)}
        role="status"
        aria-live="polite"
        aria-label="Loading"
        {...props}
      >
        <svg
          className={cn("animate-spin text-muted-foreground", sizeMap[size])}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
        <span className="sr-only">Loading...</span>
      </div>
    );
  }
);
Loading.displayName = "Loading";

export { Loading };
