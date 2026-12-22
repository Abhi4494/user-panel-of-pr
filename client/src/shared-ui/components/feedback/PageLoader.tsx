import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

export interface PageLoaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Optional context message shown beneath the bar (e.g. "Preparing your dashboard…"). */
  message?: string;
}

/**
 * Full-surface loader for loading a whole page / service / remote. An
 * indeterminate brand-gradient bar + optional message. Brand colors are FIXED
 * (not theme `--primary`, which differs between the shell and each remote) so
 * it looks identical everywhere — one loader across the whole platform.
 *
 * Use this for route/remote/service transitions. Use `<Loading>` only for tiny
 * inline cases (e.g. a spinner inside a button).
 */
const PageLoader = React.forwardRef<HTMLDivElement, PageLoaderProps>(
  ({ className, message, ...props }, ref) => (
    <div
      ref={ref}
      role="status"
      aria-live="polite"
      aria-label={message ?? "Loading"}
      className={cn(
        "flex h-full min-h-[180px] w-full flex-col items-center justify-center gap-4 py-12",
        className,
      )}
      {...props}
    >
      <div className="h-1.5 w-44 overflow-hidden rounded-full bg-[#ede9fe]">
        <div
          className="h-full w-2/5 rounded-full bg-linear-to-r/srgb from-[#8b5cf6] to-[#7c3aed]"
          style={{ animation: "pr-pageloader-slide 1.3s ease-in-out infinite" }}
        />
      </div>
      {message && <p className="text-sm font-medium text-ink-muted">{message}</p>}
      <span className="sr-only">{message ?? "Loading"}</span>
      <style>
        {"@keyframes pr-pageloader-slide{0%{transform:translateX(-100%)}100%{transform:translateX(350%)}}"}
      </style>
    </div>
  ),
);
PageLoader.displayName = "PageLoader";

export { PageLoader };
