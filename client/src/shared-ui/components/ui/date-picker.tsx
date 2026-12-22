import * as React from "react";
import * as PopoverPrimitive from "@radix-ui/react-popover";
import { DayPicker, type DateRange, type DropdownProps } from "react-day-picker";
import { format } from "date-fns";
import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

/**
 * DatePicker / DateRangePicker — Radix Popover field + react-day-picker (v9)
 * calendar. The trigger mirrors the restored Select trigger exactly (h-10 w-full
 * rounded-md border-input bg-background px-3 text-sm, ring-ring focus) with a
 * leading lucide Calendar icon. The calendar panel is a bg-popover / shadow-md
 * surface: selected day fills bg-primary, today gets a border, and an in-range
 * span uses bg-accent with the ends filled bg-primary. All sizing/typography
 * comes from the single library contract (standard Tailwind + shadcn tokens).
 */

/** Trigger styling cloned from the restored Select trigger. */
const triggerClassName = cn(
  "flex h-10 w-full items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
  "focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

/** Popover panel surface — matches Select content (bg-popover, border, shadow). */
const panelClassName =
  "z-50 rounded-md border bg-popover p-3 text-popover-foreground shadow-md";

/** Shared react-day-picker styling so single + range calendars look identical. */
const dayPickerClassNames = {
  months: "flex flex-col",
  month: "space-y-3",
  month_caption: "flex items-center justify-center h-9 px-9 relative",
  caption_label: "text-sm font-medium text-foreground",
  // Month + year dropdowns (captionLayout="dropdown"). The selects themselves
  // are styled by the custom Dropdown component below; this just lays them out.
  dropdowns: "flex items-center justify-center gap-1.5",
  nav: "absolute inset-x-0 top-0 flex items-center justify-between h-9",
  button_previous:
    "inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40 disabled:pointer-events-none",
  button_next:
    "inline-flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground disabled:opacity-40 disabled:pointer-events-none",
  month_grid: "w-full border-collapse",
  weekdays: "flex",
  weekday:
    "h-9 w-9 text-xs font-medium text-muted-foreground flex items-center justify-center",
  weeks: "",
  week: "flex w-full",
  day: "h-9 w-9 p-0 text-center",
  day_button:
    "inline-flex h-9 w-9 items-center justify-center rounded-md text-sm text-foreground transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1",
  outside: "text-muted-foreground opacity-50",
  disabled: "text-muted-foreground opacity-50 pointer-events-none",
  hidden: "invisible",
} as const;

const dayPickerModifierClassNames = {
  today: "[&>button]:border [&>button]:border-input",
  selected:
    "[&>button]:bg-primary [&>button]:text-primary-foreground [&>button:hover]:bg-primary [&>button:hover]:text-primary-foreground",
  range_start:
    "rounded-l-md bg-accent [&>button]:bg-primary [&>button]:text-primary-foreground [&>button:hover]:bg-primary [&>button:hover]:text-primary-foreground",
  range_end:
    "rounded-r-md bg-accent [&>button]:bg-primary [&>button]:text-primary-foreground [&>button:hover]:bg-primary [&>button:hover]:text-primary-foreground",
  range_middle:
    "bg-accent [&>button]:bg-transparent [&>button]:text-accent-foreground [&>button:hover]:bg-accent",
} as const;

const calendarChevron = (props: {
  orientation?: "left" | "right" | "up" | "down";
}) => {
  if (props.orientation === "left") return <ChevronLeft className="size-4" />;
  return <ChevronRight className="size-4" />;
};

// Styled month/year dropdown for captionLayout="dropdown" — a branded Radix
// Select (popover + styled items) instead of the OS-native <select> list, so the
// month/year picker matches the rest of the design system. react-day-picker hands
// us a native-select onChange, so we re-emit a synthetic change event on select.
const calendarDropdown = ({ options, value, onChange }: DropdownProps) => (
  <Select
    value={value != null ? String(value) : undefined}
    onValueChange={(next) =>
      onChange?.({ target: { value: next } } as unknown as React.ChangeEvent<HTMLSelectElement>)
    }
  >
    <SelectTrigger className="h-8 w-auto gap-1 rounded-md px-2 text-sm font-medium focus:ring-1 focus:ring-offset-1">
      <SelectValue />
    </SelectTrigger>
    <SelectContent className="max-h-60">
      {options?.map((opt) => (
        <SelectItem key={opt.value} value={String(opt.value)} disabled={opt.disabled}>
          {opt.label}
        </SelectItem>
      ))}
    </SelectContent>
  </Select>
);

// Navigable range for the year dropdown. Wide enough for historical trade data
// (back to 2000) and forward-dated access windows (current year + 5).
const CAL_START_MONTH = new Date(2000, 0);
const CAL_END_MONTH = new Date(new Date().getFullYear() + 5, 11);

export interface DatePickerProps {
  value: Date | undefined;
  onChange: (value: Date | undefined) => void;
  /** date-fns format string for the trigger label. Defaults to `yyyy-MM-dd`. */
  dateFormat?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const DatePicker = React.forwardRef<HTMLButtonElement, DatePickerProps>(
  (
    {
      value,
      onChange,
      dateFormat = "yyyy-MM-dd",
      placeholder = "Select date",
      disabled = false,
      className,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);

    const handleSelect = (next: Date | undefined) => {
      onChange(next);
      if (next) setOpen(false);
    };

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
              {value ? format(value, dateFormat) : placeholder}
            </span>
          </button>
        </PopoverPrimitive.Trigger>
        <PopoverPrimitive.Portal>
          <PopoverPrimitive.Content
            align="start"
            sideOffset={4}
            className={panelClassName}
          >
            <DayPicker
              mode="single"
              selected={value}
              onSelect={handleSelect}
              defaultMonth={value}
              captionLayout="dropdown"
              startMonth={CAL_START_MONTH}
              endMonth={CAL_END_MONTH}
              showOutsideDays
              classNames={dayPickerClassNames}
              modifiersClassNames={dayPickerModifierClassNames}
              components={{ Chevron: calendarChevron, Dropdown: calendarDropdown }}
            />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
DatePicker.displayName = "DatePicker";

export interface DateRangePickerProps {
  value: { from?: Date; to?: Date };
  onChange: (value: { from?: Date; to?: Date }) => void;
  /** date-fns format string for each end of the trigger label. Defaults to `yyyy-MM-dd`. */
  dateFormat?: string;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const DateRangePicker = React.forwardRef<
  HTMLButtonElement,
  DateRangePickerProps
>(
  (
    {
      value,
      onChange,
      dateFormat = "yyyy-MM-dd",
      placeholder = "Select date range",
      disabled = false,
      className,
    },
    ref,
  ) => {
    const [open, setOpen] = React.useState(false);

    const selected: DateRange | undefined = value.from
      ? { from: value.from, to: value.to }
      : undefined;

    const handleSelect = (next: DateRange | undefined) => {
      onChange({ from: next?.from, to: next?.to });
      if (next?.from && next?.to) setOpen(false);
    };

    const label = value.from
      ? value.to
        ? `${format(value.from, dateFormat)} – ${format(value.to, dateFormat)}`
        : format(value.from, dateFormat)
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
                !value.from && "text-muted-foreground",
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
            className={panelClassName}
          >
            <DayPicker
              mode="range"
              selected={selected}
              onSelect={handleSelect}
              defaultMonth={value.from}
              captionLayout="dropdown"
              startMonth={CAL_START_MONTH}
              endMonth={CAL_END_MONTH}
              numberOfMonths={2}
              showOutsideDays
              classNames={{
                ...dayPickerClassNames,
                months: "flex flex-col gap-4 sm:flex-row",
              }}
              modifiersClassNames={dayPickerModifierClassNames}
              components={{ Chevron: calendarChevron, Dropdown: calendarDropdown }}
            />
          </PopoverPrimitive.Content>
        </PopoverPrimitive.Portal>
      </PopoverPrimitive.Root>
    );
  },
);
DateRangePicker.displayName = "DateRangePicker";

export { DatePicker, DateRangePicker };
