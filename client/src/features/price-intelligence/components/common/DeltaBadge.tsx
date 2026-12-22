import { cn } from "@procure-resource/ui";
import { formatPct } from "@/features/price-intelligence/lib/format";

interface DeltaBadgeProps {
  value: number;
  suffix?: string;
  /** "price" = green when up (Explore cards in the Figma); "cost" = red when up (detail KPIs, procurement view). */
  mode?: "price" | "cost";
  className?: string;
}

export function DeltaBadge({ value, suffix = "MoM", mode = "price", className }: DeltaBadgeProps) {
  const good = mode === "price" ? value >= 0 : value <= 0;
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-semibold",
        good ? "bg-success-subtle text-emerald-700" : "bg-error-subtle text-red-600",
        className,
      )}
    >
      {formatPct(value)} {suffix}
    </span>
  );
}
