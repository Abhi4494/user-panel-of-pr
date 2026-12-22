import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";

const SettingsList = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("flex flex-col", className)} {...props} />
));
SettingsList.displayName = "SettingsList";

export interface SettingsListItemProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "title"> {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** The right-aligned control (e.g. a Switch). */
  children: React.ReactNode;
  /** Associates the title text with a control for click/label semantics. */
  htmlFor?: string;
}

const SettingsListItem = React.forwardRef<HTMLDivElement, SettingsListItemProps>(
  ({ title, description, children, htmlFor, className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "flex items-center justify-between gap-4 border-b py-4 last:border-0",
        className
      )}
      {...props}
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        {htmlFor != null ? (
          <label
            htmlFor={htmlFor}
            className="text-sm font-medium text-foreground"
          >
            {title}
          </label>
        ) : (
          <span className="text-sm font-medium text-foreground">{title}</span>
        )}
        {description != null && (
          <span className="text-xs text-muted-foreground">{description}</span>
        )}
      </div>
      <div className="flex shrink-0 items-center">{children}</div>
    </div>
  )
);
SettingsListItem.displayName = "SettingsListItem";

export { SettingsList, SettingsListItem };
