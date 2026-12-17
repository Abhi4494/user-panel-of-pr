export function formatPrice(value: number, opts: { decimals?: number } = {}): string {
  const decimals = opts.decimals ?? 2;
  return `$${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
}

/** A price in any currency code ("usd", "EUR"); falls back to the code in front of the number when the code is unknown. */
export function formatMoney(value: number, currency = "usd", decimals = 2): string {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: currency.toUpperCase(), minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value);
  } catch {
    return `${currency.toUpperCase()} ${value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}`;
  }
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

/** 850 -> "850 kt/yr", 1200 -> "1.2 Mt/yr" (capacity given in kt per year). */
export function formatCapacity(ktpa: number): string {
  if (ktpa >= 1000) return `${(ktpa / 1000).toFixed(1)} Mt/yr`;
  return `${Math.round(ktpa)} kt/yr`;
}

/** 740 -> "740K t/y", 1200 -> "1.2M t/y": the compact form used on the map card. */
export function formatCapacityShort(ktpa: number): string {
  if (ktpa >= 1000) return `${(ktpa / 1000).toFixed(1)}M t/y`;
  return `${Math.round(ktpa)}K t/y`;
}

/** 0.34 -> "0.34% global". */
export function formatGlobalShare(pct: number): string {
  return `${+pct.toFixed(2)}% global`;
}

/** An ISO timestamp as "just now", "6h ago" or "3d ago". */
export function formatAgo(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - Date.parse(iso)) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

/** Whole days -> "today", "1 day ago", "3 days ago". */
export function formatDaysAgo(days: number): string {
  if (days <= 0) return "today";
  return days === 1 ? "1 day ago" : `${days} days ago`;
}
