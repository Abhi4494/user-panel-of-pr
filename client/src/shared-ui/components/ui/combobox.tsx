import * as React from "react";
import { ChevronDown, Search, Check } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";

/**
 * Combobox — searchable single-select, matching the procure360 dropdown pattern:
 * an ABSOLUTELY-positioned panel (no portal) that scrolls smoothly with the page.
 */
export interface ComboboxOption {
  label: string;
  value: string;
  disabled?: boolean;
}

export interface ComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  /** Primary change handler (existing consumers pass `onChange`). */
  onChange?: (value: string) => void;
  /** Alias for `onChange`. */
  onValueChange?: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  emptyText?: string;
  disabled?: boolean;
  className?: string;
}

const Combobox = React.forwardRef<HTMLDivElement, ComboboxProps>(
  (
    {
      options,
      value,
      onChange,
      onValueChange,
      placeholder = "Select…",
      searchPlaceholder = "Search…",
      emptyText = "No results found.",
      disabled = false,
      className,
    },
    ref
  ) => {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const [dropUp, setDropUp] = React.useState(false);
    const rootRef = React.useRef<HTMLDivElement>(null);
    React.useImperativeHandle(ref, () => rootRef.current as HTMLDivElement);

    // Open upward when there isn't room below (e.g. a picker at the bottom of a
    // table/card) so the panel is never clipped.
    React.useLayoutEffect(() => {
      if (!open || !rootRef.current) return;
      const rect = rootRef.current.getBoundingClientRect();
      const PANEL = 320;
      const spaceBelow = window.innerHeight - rect.bottom;
      setDropUp(spaceBelow < PANEL && rect.top > spaceBelow);
    }, [open]);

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

    const selected = options.find((o) => o.value === value) ?? null;
    const filtered = React.useMemo(() => {
      const q = query.trim().toLowerCase();
      if (!q) return options;
      return options.filter(
        (o) => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q)
      );
    }, [options, query]);

    const select = (v: string) => {
      onChange?.(v);
      onValueChange?.(v);
      setOpen(false);
    };

    return (
      <div ref={rootRef} className={cn("relative w-full", className)}>
        <button
          type="button"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          onClick={() => !disabled && setOpen((o) => !o)}
          className={cn(
            "flex h-10 w-full items-center justify-between gap-2 rounded-md border border-input bg-background px-3 text-sm ring-offset-background",
            "focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
            open && "ring-2 ring-ring ring-offset-2"
          )}
        >
          <span className={cn("line-clamp-1 text-left", !selected && "text-muted-foreground")}>
            {selected ? selected.label : placeholder}
          </span>
          <ChevronDown className="h-4 w-4 shrink-0 text-gray-400" />
        </button>

        {open && (
          <div
            className={cn(
              "absolute left-0 z-50 w-full min-w-56 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg",
              dropUp ? "bottom-full mb-1" : "top-full mt-1"
            )}
          >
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
            <div className="max-h-60 overflow-y-auto py-1">
              {filtered.length === 0 ? (
                <div className="px-3 py-6 text-center text-xs text-gray-400">{emptyText}</div>
              ) : (
                filtered.map((opt) => {
                  const isSel = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => select(opt.value)}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 px-3 py-1.5 text-left text-xs text-gray-700 hover:bg-gray-50",
                        isSel && "bg-purple-50 font-medium text-purple-700",
                        opt.disabled && "pointer-events-none opacity-50"
                      )}
                    >
                      <span className="line-clamp-1 flex-1">{opt.label}</span>
                      {isSel && <Check className="h-3.5 w-3.5 shrink-0 text-purple-600" />}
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
Combobox.displayName = "Combobox";

export { Combobox };
