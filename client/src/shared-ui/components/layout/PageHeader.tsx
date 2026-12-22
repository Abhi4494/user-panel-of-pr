import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";
import { Separator } from "@/shared-ui/components/ui/separator";

export interface PageHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  /** Page title */
  title: string;
  /** Optional description shown below the title */
  description?: string;
  /** Optional actions rendered on the right side (pass as children) */
  children?: React.ReactNode;
}

const PageHeader = React.forwardRef<HTMLDivElement, PageHeaderProps>(
  ({ className, title, description, children, ...props }, ref) => {
    return (
      <div ref={ref} className={cn("space-y-4", className)} {...props}>
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
            {description && (
              <p className="text-muted-foreground">{description}</p>
            )}
          </div>
          {children && (
            <div className="flex items-center gap-2">{children}</div>
          )}
        </div>
        <Separator />
      </div>
    );
  }
);
PageHeader.displayName = "PageHeader";

export { PageHeader };
