import * as React from "react";
import { ChevronDown, Search, Check, X } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * MultiSelect — matches the procure360 dropdown pattern (client-approved):
 * an ABSOLUTELY-positioned panel (NOT a portal) so it scrolls smoothly with the
 * page instead of re-measuring on every scroll. Outside-click + Escape close it.
 *
 * `variant` controls the trigger text:
 *  - 'counter' (default) — the single label when 1 is selected, else "N selected"
 *  - 'chips'             — removable chips
 *  - 'placeholder'      — placeholder only
 */
export interface MultiSelectOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface MultiSelectProps {
  options: MultiSelectOption[];
  value: string[];
  onChange: (value: string[]) => void;
  variant?: "chips" | "counter" | "placeholder";
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
  /** Force the in-list search box on/off. Defaults to on when there are >4 options. */
  searchable?: boolean;
}

const SEARCH_THRESHOLD = 4;

const MultiSelect = React.forwardRef<HTMLDivElement, MultiSelectProps>(
  (
    {
      options,
      value,
      onChange,
      variant = "counter",
      placeholder = "Select…",
      searchPlaceholder = "Search…",
      emptyText = "No results found.",
      disabled = false,
      className,
      searchable,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    // Close on outside click + Escape (procure360 pattern).
    React.useEffect(() => {
      if (!open) return;
      const onDown = (e: MouseEvent) => {
        if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
      };
      const onKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") setOpen(false);
      };
      document.addEventListener("mousedown", onDown);
      document.addEventListener("keydown", onKey);
      return () => {
        document.removeEventListener("mousedown", onDown);
        document.removeEventListener("keydown", onKey);
      };
    }, [open]);

    React.useEffect(() => {
      if (!open) setQuery("");
    }, [open]);

    const selectedOptions = React.useMemo(
      () => options.filter((o) => value.includes(o.value)),
      [options, value]
    );
    const showSearch = searchable ?? options.length > SEARCH_THRESHOLD;
    const filtered = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return options;
      return options.filter(
        (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
      );
    }, [options, query]);

    const toggle = (v: string) =>
      onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
    const removeChip = (v: string, e: React.MouseEvent) => {
      e.stopPropagation();
      onChange(value.filter((x) => x !== v));
    };
    const hasSelection = value.length > 0;

    return (
      <div ref={rootRef} className={cn("relative w-full", className)}>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => !disabled && setOpen((o) => !o)}
          className={cn(
            "flex min-h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background",
            "focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            open && "ring-2 ring-ring ring-offset-2"
          )}
        >
          <span className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5 text-left">
            {!hasSelection && <span className="text-muted-foreground">{placeholder}</span>}
            {hasSelection && variant === "placeholder" && (
              <span className="text-muted-foreground">{placeholder}</span>
            )}
            {hasSelection && variant === "counter" && (
              <span className="line-clamp-1">
                {value.length === 1 ? selectedOptions[0]?.label ?? "1 selected" : `${value.length} selected`}
              </span>
            )}
            {hasSelection &&
              variant === "chips" &&
              selectedOptions.map((opt) => (
                <span
                  key={opt.value}
                  className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2 py-0.5 text-xs"
                >
                  <span className="line-clamp-1">{opt.label}</span>
                  <span
                    role="button"
                    tabIndex={-1}
                    aria-label={`Remove ${opt.label}`}
                    onClick={(e) => removeChip(opt.value, e)}
                    className="shrink-0 rounded-full p-0.5 text-gray-400 hover:text-gray-600"
                  >
                    <X className="h-3 w-3" />
                  </span>
                </span>
              ))}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
        </button>

        {open && (
          <div className="absolute left-0 top-full z-50 mt-1 w-full min-w-56 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
            {showSearch && (
              <div className="flex items-center gap-2 border-b border-gray-100 px-3 py-2">
                <Search className="h-3.5 w-3.5 shrink-0 text-gray-400" />
                <input
                  autoFocus
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="w-full bg-transparent text-xs text-gray-700 outline-hidden placeholder:text-gray-400"
                />
              </div>
            )}
            <div className="max-h-60 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-gray-400">{emptyText}</div>
              ) : (
                filtered.map((opt) => {
                  const checked = value.includes(opt.value);
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => toggle(opt.value)}
                      className={cn(
                        "flex w-full items-center gap-2 px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-50",
                        checked && "bg-purple-50 font-medium text-purple-700",
                        opt.disabled && "pointer-events-none opacity-50"
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border",
                          checked ? "border-purple-600 bg-purple-600" : "border-gray-300"
                        )}
                      >
                        {checked && <Check className="h-2.5 w-2.5 text-white" />}
                      </span>
                      <span className="line-clamp-1 flex-1">{opt.label}</span>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    );
  }
);
MultiSelect.displayName = "MultiSelect";

export { MultiSelect };
