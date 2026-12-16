import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@procure-resource/ui";

interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  active?: boolean;
  count?: number;
  children: ReactNode;
}

/** Pill filter chip (Re-Branding). Selected = lavender fill + brand text. */
export function Chip({ active, count, className, children, ...rest }: ChipProps) {
  return (
    <button type="button" data-active={active ? "true" : "false"} aria-pressed={active} className={cn("pi-chip", className)} {...rest}>
      {children}
      {count !== undefined && (
        <span className="rounded-full bg-white/70 px-1.5 text-[10px] font-semibold text-ink-muted">{count}</span>
      )}
    </button>
  );
}
