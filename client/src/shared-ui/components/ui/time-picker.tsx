import * as React from "react";
import { Clock } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared-ui/components/ui/select";

/**
 * TimePicker — a 24-hour `HH:mm` time field composed from two restored Selects
 * (hours 00-23, minutes 00-59) sitting inline behind a leading lucide Clock
 * icon. Composing the canonical Select means the control height, radius,
 * border, focus ring, and option styling are guaranteed identical to every
 * other select in the library — the single consistency contract.
 */

const HOURS = Array.from({ length: 24 }, (_, i) =>
  i.toString().padStart(2, "0"),
);
const MINUTES = Array.from({ length: 60 }, (_, i) =>
  i.toString().padStart(2, "0"),
);

function parseTime(value: string | undefined): {
  hour: string;
  minute: string;
} {
  if (value && /^\d{2}:\d{2}$/.test(value)) {
    const [hour = "", minute = ""] = value.split(":");
    return { hour, minute };
  }
  return { hour: "", minute: "" };
}

export interface TimePickerProps {
  /** Time as a `HH:mm` 24-hour string (e.g. `09:30`). */
  value: string | undefined;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
}

const TimePicker = React.forwardRef<HTMLDivElement, TimePickerProps>(
  ({ value, onChange, placeholder, disabled = false, className }, ref) => {
    const { hour, minute } = parseTime(value);

    const commit = (nextHour: string, nextMinute: string) => {
      const h = nextHour || "00";
      const m = nextMinute || "00";
      onChange(`${h}:${m}`);
    };

    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-2", className)}
        aria-label={placeholder ?? "Select time"}
      >
        <Clock className="size-4 shrink-0 text-muted-foreground" />
        <Select
          value={hour || undefined}
          onValueChange={(next) => commit(next, minute)}
          disabled={disabled}
        >
          <SelectTrigger className="w-18" aria-label="Hour">
            <SelectValue placeholder="HH" />
          </SelectTrigger>
          <SelectContent>
            {HOURS.map((h) => (
              <SelectItem key={h} value={h}>
                {h}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <span className="text-sm text-muted-foreground">:</span>
        <Select
          value={minute || undefined}
          onValueChange={(next) => commit(hour, next)}
          disabled={disabled}
        >
          <SelectTrigger className="w-18" aria-label="Minute">
            <SelectValue placeholder="MM" />
          </SelectTrigger>
          <SelectContent>
            {MINUTES.map((m) => (
              <SelectItem key={m} value={m}>
                {m}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  },
);
TimePicker.displayName = "TimePicker";

export { TimePicker };
