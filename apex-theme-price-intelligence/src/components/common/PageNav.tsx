import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@procure-resource/ui";

interface PageNavProps {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
  className?: string;
}

/** "← Prev  1 2 3  Next →" pagination from the Price Analysis frame. */
export function PageNav({ page, totalPages, onChange, className }: PageNavProps) {
  if (totalPages <= 1) return null;
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const btn = "inline-flex h-8 items-center gap-1 rounded-lg px-2.5 text-sm font-medium transition-colors disabled:pointer-events-none disabled:opacity-40";
  return (
    <nav aria-label="Pagination" className={cn("flex items-center gap-1", className)}>
      <button type="button" className={cn(btn, "text-ink-muted hover:bg-surface-muted")} disabled={page === 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft className="size-3.5" aria-hidden /> Prev
      </button>
      {pages.map((p) => (
        <button
          key={p}
          type="button"
          aria-current={p === page ? "page" : undefined}
          onClick={() => onChange(p)}
          className={cn(btn, "min-w-8 justify-center", p === page ? "bg-brand text-white shadow-sm" : "text-brand hover:bg-lavender")}
        >
          {p}
        </button>
      ))}
      <button type="button" className={cn(btn, "text-ink-muted hover:bg-surface-muted")} disabled={page === totalPages} onClick={() => onChange(page + 1)}>
        Next <ArrowRight className="size-3.5" aria-hidden />
      </button>
    </nav>
  );
}
