export function formatPrice(value: number, opts: { decimals?: number } = {}): string {
  const decimals = opts.decimals ?? 2;
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/** 1245 -> $1.2K, 32450 -> $32.5K, 239 -> $239 (the compact form the staging cards use). */
export function formatCompactPrice(value: number): string {
  if (value >= 10_000) return `$${Math.round(value / 1000)}K`;
  if (value >= 1000) return `$${(value / 1000).toFixed(1).replace(/\.0$/, "")}K`;
  return `$${Math.round(value)}`;
}

export function formatPct(value: number, decimals = 1): string {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${Math.abs(value).toFixed(decimals).replace(/\.0+$/, "")}%`;
}

export function formatShortDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
