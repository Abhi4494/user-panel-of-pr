import { Lock } from "lucide-react";
import { cn } from "@procure-resource/ui";
import { RANGES, type Range } from "@/features/price-intelligence/data/series";

interface RangeToggleProps {
  value: Range;
  onChange: (range: Range) => void;
  className?: string;
}

/** 3M · 6M · 1Y · 3Y · 5Y · Max segmented toggle. "Max" carries a lock in the design (premium history). */
export function RangeToggle({ value, onChange, className }: RangeToggleProps) {
  return (
    <div role="group" aria-label="Time range" className={cn("inline-flex items-center rounded-lg bg-surface-muted p-0.5", className)}>
      {RANGES.map((r) => {
        const active = r === value;
        return (
          <button
            key={r}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(r)}
            className={cn(
              "inline-flex h-7 min-w-9 items-center justify-center gap-1 rounded-md px-2.5 text-xs font-medium transition-colors",
              active ? "bg-brand text-white shadow-xs" : "text-ink-muted hover:text-ink",
            )}
          >
            {r}
            {r === "Max" && <Lock className="size-3" aria-hidden />}
          </button>
        );
      })}
    </div>
  );
}
