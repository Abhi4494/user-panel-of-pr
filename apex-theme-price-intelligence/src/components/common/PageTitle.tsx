import type { ReactNode } from "react";
import { cn } from "@procure-resource/ui";

interface PageTitleProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Small inline element after the title, e.g. a LIVE pill. */
  badge?: ReactNode;
  /** Element before the title, e.g. a Back link. */
  leading?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

/** The one page heading. Every screen uses it so title size, weight and spacing stay identical. */
export function PageTitle({ title, subtitle, badge, leading, actions, className }: PageTitleProps) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-end justify-between gap-3", className)}>
      <div className="flex items-center gap-4">
        {leading}
        <div>
          <h1 className="flex items-center gap-2 text-[28px] font-bold leading-9 tracking-tight text-ink">
            {title}
            {badge}
          </h1>
          {subtitle && <p className="mt-0.5 text-sm text-ink-muted">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
