import * as React from "react";
import * as ToggleGroupPrimitive from "@radix-ui/react-toggle-group";
import { Lock } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * SegmentedControl — THE permission control.
 *
 * Built on Radix ToggleGroup (single). Matches the shadcn segmented look from the
 * one contract: a muted track (rounded-md bg-muted p-0.5) holding compact segments
 * (h-8 px-3 text-xs font-medium rounded-sm). Active fill is value-coded:
 *   grant   → bg-success text-white
 *   revoke  → bg-destructive text-destructive-foreground
 *   inherit → bg-background shadow-xs text-foreground
 * `locked` renders a Lock icon and blocks all interaction. `mode` chooses the
 * 2-segment (Grant|Revoke) or 3-segment (Inherit|Grant|Revoke, default) set;
 * pass `options` to override the rendered segments entirely.
 *
 * Active-state classes are written as complete, statically-analyzable Tailwind
 * strings (already `data-[state=on]:`-prefixed) so the JIT content scanner can
 * extract them — never assemble variant prefixes dynamically.
 */
export type SegmentedControlValue = "grant" | "revoke" | "inherit";

export interface SegmentedControlOption {
  /** Stable value emitted via onValueChange. */
  value: string;
  /** Visible label. */
  label: string;
  /**
   * Active-state classes, each FULLY written with the `data-[state=on]:` variant
   * prefix (e.g. "data-[state=on]:bg-success data-[state=on]:text-white").
   * Omit to fall back to the inherit-style fill.
   */
  activeClassName?: string;
}

const FALLBACK_ACTIVE =
  "data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-xs";

const PERMISSION_OPTIONS: Record<SegmentedControlValue, SegmentedControlOption> = {
  inherit: {
    value: "inherit",
    label: "Inherit",
    activeClassName:
      "data-[state=on]:bg-background data-[state=on]:text-foreground data-[state=on]:shadow-xs",
  },
  grant: {
    value: "grant",
    label: "Grant",
    activeClassName: "data-[state=on]:bg-success data-[state=on]:text-white",
  },
  revoke: {
    value: "revoke",
    label: "Revoke",
    activeClassName:
      "data-[state=on]:bg-destructive data-[state=on]:text-destructive-foreground",
  },
};

const MODE_OPTIONS: Record<"2seg" | "3seg", SegmentedControlOption[]> = {
  "2seg": [PERMISSION_OPTIONS.grant, PERMISSION_OPTIONS.revoke],
  "3seg": [
    PERMISSION_OPTIONS.inherit,
    PERMISSION_OPTIONS.grant,
    PERMISSION_OPTIONS.revoke,
  ],
};

export interface SegmentedControlProps
  extends Omit<
    React.ComponentPropsWithoutRef<typeof ToggleGroupPrimitive.Root>,
    "type" | "value" | "onValueChange" | "defaultValue"
  > {
  /** Preset option set: Grant|Revoke or Inherit|Grant|Revoke. Ignored if `options` is given. */
  mode?: "2seg" | "3seg";
  /** Override the rendered segments entirely. */
  options?: SegmentedControlOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  /** Render a lock icon and block interaction (a visual + functional lock). */
  locked?: boolean;
}

const SegmentedControl = React.forwardRef<
  React.ElementRef<typeof ToggleGroupPrimitive.Root>,
  SegmentedControlProps
>(
  (
    {
      className,
      mode = "3seg",
      options,
      value,
      defaultValue,
      onValueChange,
      disabled,
      locked,
      ...props
    },
    ref
  ) => {
    const items = options ?? MODE_OPTIONS[mode];
    const isDisabled = disabled || locked;

    return (
      <ToggleGroupPrimitive.Root
        ref={ref}
        type="single"
        value={value}
        defaultValue={defaultValue}
        onValueChange={(next) => {
          // Radix emits "" when the active item is toggled off; keep selection sticky.
          if (next) onValueChange?.(next);
        }}
        disabled={isDisabled}
        data-locked={locked || undefined}
        className={cn(
          "inline-flex items-center gap-0.5 rounded-md bg-muted p-0.5",
          isDisabled && "opacity-60",
          className
        )}
        {...props}
      >
        {items.map((opt) => (
          <ToggleGroupPrimitive.Item
            key={opt.value}
            value={opt.value}
            disabled={isDisabled}
            className={cn(
              "inline-flex h-9 items-center justify-center gap-1.5 rounded-sm px-4 text-sm font-medium text-muted-foreground transition-colors",
              "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
              "disabled:cursor-not-allowed",
              "[&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
              opt.activeClassName ?? FALLBACK_ACTIVE
            )}
          >
            {locked && <Lock aria-hidden="true" />}
            {opt.label}
          </ToggleGroupPrimitive.Item>
        ))}
      </ToggleGroupPrimitive.Root>
    );
  }
);
SegmentedControl.displayName = "SegmentedControl";

export { SegmentedControl };
