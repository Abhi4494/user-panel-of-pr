import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

export interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  /** Section title */
  title: string;
  /** Optional description shown below the title */
  description?: string;
  /** Content rendered inside the section */
  children: React.ReactNode;
}

const Section = React.forwardRef<HTMLElement, SectionProps>(
  ({ className, title, description, children, ...props }, ref) => {
    return (
      <section
        ref={ref}
        className={cn("space-y-4", className)}
        {...props}
      >
        <div className="space-y-1">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        <div>{children}</div>
      </section>
    );
  }
);
Section.displayName = "Section";

export { Section };
