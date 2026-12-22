import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * MonthYearRangePicker — pick a start month-year then an end month-year. The
 * trigger mirrors the restored Select trigger exactly (h-10 w-full rounded-md
 * border-input bg-background px-3 text-sm, ring-ring focus) with a leading
 * lucide Calendar icon. The panel is a bg-popover / shadow-md surface with two
 * sides (From / To); each side has a year stepper and a 3x4 month grid. The
 * selected month fills bg-primary. All sizing/typography comes from the single
 * library contract (standard Tailwind + shadcn tokens).
 */

const MONTH_LABELS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
] as const;

export interface MonthYear {
  /** 0-indexed month (0 = January, 11 = December). */
  month: number;
  year: number;
}

export interface MonthYearRangePickerProps {
  value: { from: MonthYear; to: MonthYear };
  onChange: (value: { from: MonthYear; to: MonthYear }) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

/** Trigger styling cloned from the restored Select trigger. */
const triggerClassName = cn(
  "flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
  "focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

function formatMonthYear(my: MonthYear): string {
  return `${MONTH_LABELS[my.month]} ${my.year}`;
}

interface MonthYearPanelProps {
  label: string;
  value: MonthYear;
  onChange: (next: MonthYear) => void;
}

function MonthYearPanel({ label, value, onChange }: MonthYearPanelProps) {
  const [viewYear, setViewYear] = React.useState(value.year);

  React.useEffect(() => {
    setViewYear(value.year);
  }, [value.year]);

  return (
    <div className="flex flex-col gap-2">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="Previous year"
          onClick={() => setViewYear((y) => y - 1)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ChevronLeft className="size-4" />
        </button>
        <span className="text-sm font-medium text-foreground">{viewYear}</span>
        <button
          type="button"
          aria-label="Next year"
          onClick={() => setViewYear((y) => y + 1)}
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          <ChevronRight className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-3 gap-1">
        {MONTH_LABELS.map((m, idx) => {
          const isActive = value.month === idx && value.year === viewYear;
          return (
            <button
              key={m}
              type="button"
              aria-selected={isActive}
              onClick={() => onChange({ month: idx, year: viewYear })}
              className={cn(
                "flex h-9 select-none items-center justify-center rounded-md text-sm outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
                isActive
                  ? "bg-primary text-primary-foreground"
                  : "text-foreground hover:bg-accent hover:text-accent-foreground",
              )}
            >
              {m}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const MonthYearRangePicker = React.forwardRef<
  HTMLButtonElement,
  MonthYearRangePickerProps
>(
  (
    {
      value,
      onChange,
      placeholder = "Select month range",
      disabled = false,
      className,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);

    const label = value
      ? `${formatMonthYear(value.from)} – ${formatMonthYear(value.to)}`
      : placeholder;

    return (
      <PopoverPrimitive.Root
        open={open}
        onOpenChange={(o) => !disabled && setOpen(o)}
      >
        <PopoverPrimitive.Trigger asChild>
          <button
            ref={ref}
            type="button"
            disabled={disabled}
            className={cn(triggerClassName, className)}
          >
            <Calendar className="size-4 shrink-0 text-muted-foreground" />
            <span
              className={cn(
                "line-clamp-1 flex-1 text-left",
                !value && "text-muted-foreground",
              )}
            >
              {label}
            </span>
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className="z-50 rounded-md border bg-popover p-3 text-popover-foreground shadow-md"
          >
            <div className="flex flex-col gap-4 sm:flex-row sm:divide-x sm:divide-border">
              <div className="w-56 sm:pr-4">
                <MonthYearPanel
                  label="From"
                  value={value.from}
                  onChange={(from) => onChange({ from, to: value.to })}
                />
              </div>
              <div className="w-56 sm:pl-4">
                <MonthYearPanel
                  label="To"
                  value={value.to}
                  onChange={(to) => onChange({ from: value.from, to })}
                />
              </div>
            </div>
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
MonthYearRangePicker.displayName = "MonthYearRangePicker";

export { MonthYearRangePicker };
