import * as React from "react";

import { cn } from "@/shared-ui/lib/utils";
import { Badge } from "./badge";
import { Checkbox } from "./checkbox";

/**
 * FilterGroup — a labeled vertical list of checkbox filters, each with an
 * optional count chip (secondary Badge) on the right. Composes the restored
 * Checkbox and Badge primitives. Controlled: `value` is the array of selected
 * option values; `onChange` receives the next array on every toggle.
 */
export interface FilterGroupOption {
  label: string;
  value: string;
  count?: number;
}

export interface FilterGroupProps
  extends Omit<React.HTMLAttributes<HTMLDivElement>, "onChange"> {
  title?: string;
  options: FilterGroupOption[];
  value: string[];
  onChange: (value: string[]) => void;
}

const FilterGroup = React.forwardRef<HTMLDivElement, FilterGroupProps>(
  ({ title, options, value, onChange, className, ...props }, ref) => {
    const toggle = (optionValue: string, checked: boolean) => {
      if (checked) {
        if (value.includes(optionValue)) return;
        onChange([...value, optionValue]);
      } else {
        onChange(value.filter((v) => v !== optionValue));
      }
    };

    return (
      <div ref={ref} className={cn("flex flex-col gap-2", className)} {...props}>
        {title != null && (
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {title}
          </p>
        )}
        <div className="flex flex-col gap-0.5">
          {options.map((option) => {
            const checked = value.includes(option.value);
            return (
              <label
                key={option.value}
                className="flex cursor-pointer items-center gap-2.5 rounded-md px-2 py-1.5 transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                <Checkbox
                  checked={checked}
                  onCheckedChange={(next) => toggle(option.value, next === true)}
                />
                <span className="flex-1 text-sm">{option.label}</span>
                {option.count != null && (
                  <Badge variant="secondary" className="text-xs">
                    {option.count}
                  </Badge>
                )}
              </label>
            );
          })}
        </div>
      </div>
    );
  }
);
FilterGroup.displayName = "FilterGroup";

export { FilterGroup };
