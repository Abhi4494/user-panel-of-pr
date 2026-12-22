import type { ReactNode } from "react";
import { cn } from "@procure-resource/ui";

/** Text input look used by every account form (same as the search boxes: white, lavender focus ring). */
export const inputClass = (invalid?: boolean) =>
  cn(
    "h-10 w-full rounded-lg border bg-white px-3 text-sm text-ink placeholder:text-ink-placeholder focus-visible:outline-hidden focus-visible:ring-2 disabled:bg-surface-muted",
    invalid ? "border-red-500 focus-visible:ring-red-500/20" : "border-divider focus-visible:border-brand focus-visible:ring-brand/20",
  );

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}

/** Label + control + error line. `children` is the control and must use `id`. */
export function Field({ id, label, required, error, hint, className, children }: FieldProps) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-ink">
        {label}
        {required && <span className="text-red-500" aria-hidden> *</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="mt-1 text-xs text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>
      )}
    </div>
  );
}
