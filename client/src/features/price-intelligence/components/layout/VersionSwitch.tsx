import { useState } from "react";
import { cn } from "@procure-resource/ui";

interface VersionSwitchProps {
  label: string;
  /** Shown instead of `label` on narrow screens. */
  shortLabel: string;
  /** Called once the toggle has finished sliding. */
  onSwitch: () => void;
  className?: string;
}

/**
 * "Switch to Old Version" toggle. Same label + toggle, sizes and animation as `SwitchToNewUi` in the old panel
 * (client/src/features/dashboard/components/SwitchToNewUi.tsx); only the colours differ (white header here, navy there).
 */
export function VersionSwitch({ label, shortLabel, onSwitch, className }: VersionSwitchProps) {
  const [on, setOn] = useState(false);

  const flip = () => {
    if (on) return;
    setOn(true);
    window.setTimeout(onSwitch, 180);
  };

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={flip}
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 rounded-full text-sm font-medium whitespace-nowrap text-ink-muted transition-colors hover:text-ink focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-4",
        className,
      )}
    >
      <span className="max-lg:hidden">{label}</span>
      <span className="lg:hidden">{shortLabel}</span>
      <span aria-hidden className={cn("relative h-5 w-9 shrink-0 rounded-full transition-colors", on ? "bg-brand" : "bg-gray-300")}>
        <span className={cn("absolute left-0.5 top-0.5 size-4 rounded-full bg-white shadow-xs transition-transform", on && "translate-x-4")} />
      </span>
    </button>
  );
}
