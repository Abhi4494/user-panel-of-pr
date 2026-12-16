import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@procure-resource/ui";

interface PageNavProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

/** Page numbers to show: always the first, the last and the current page with its neighbours; "…" fills the gaps (1 … 4 5 6 … 910). */
export function visiblePages(page: number, total: number): (number | "…")[] {
  const keep = new Set([1, total, page - 1, page, page + 1]);
  if (page <= 3) [2, 3, 4].forEach((n) => keep.add(n));
  if (page >= total - 2) [total - 3, total - 2, total - 1].forEach((n) => keep.add(n));
  const sorted = [...keep].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b);
  const out: (number | "…")[] = [];
  sorted.forEach((n, i) => {
    const prev = sorted[i - 1];
    if (prev !== undefined && n - prev > 1) out.push(n - prev === 2 ? n - 1 : "…");
    out.push(n);
  });
  return out;
}

/** "← Prev  1 2 3  Next →" pagination from the Price Analysis frame. */
export function PageNav({ page, totalPages, onChange, className }: PageNavProps) {
  if (totalPages <= 1) return null;
  const pages = visiblePages(page, totalPages);
  const btn = "inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40";
  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center gap-1", className)}>
      <button type="button" className={cn(btn, "text-ink-muted hover:bg-surface-muted")} disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft className="size-3.5" aria-hidden /> Prev
      </button>
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`gap-${i}`} className="px-1 text-sm text-ink-muted" aria-hidden>…</span>
        ) : (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={cn(btn, "min-w-8 justify-center", p === page ? "bg-brand text-white shadow-sm" : "text-brand hover:bg-lavender")}
        >
          {p}
        </button>
        ),
      )}
      <button type="button" className={cn(btn, "text-ink-muted hover:bg-surface-muted")} disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next <ArrowRight className="size-3.5" aria-hidden />
      </button>
    </nav>
  );
}
