import * as React from "react";
import { Loader2, Search, X } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Input } from "./input";

/**
 * SearchBox — composes the restored Input: a relative wrapper with a leading
 * lucide Search (absolute, size-4, text-muted-foreground), the Input padded
 * pl-9 (and pr-9 when a trailing affordance is present), plus an optional
 * trailing clear (X), an animate-spin loading indicator, or a command-K kbd
 * hint. Sizing/typography come straight from Input (h-10, rounded-md,
 * border-input, bg-background, text-sm).
 */
export interface SearchBoxProps
  extends Omit<
    React.InputHTMLAttributes<HTMLInputElement>,
    "onChange" | "value"
  > {
  value?: string;
  onValueChange?: (value: string) => void;
  /** Show the trailing clear (X) button when the field has content. Default true. */
  clearable?: boolean;
  /** Called when the clear button is pressed (also clears the value). */
  onClear?: () => void;
  /** Show an animate-spin loading indicator in the trailing slot. */
  loading?: boolean;
  /** Render a command-K hint (e.g. ["⌘", "K"]) in the trailing slot. */
  shortcut?: string[];
  className?: string;
}

const SearchBox = React.forwardRef<HTMLInputElement, SearchBoxProps>(
  (
    {
      value,
      onValueChange,
      clearable = true,
      onClear,
      loading = false,
      shortcut,
      className,
      disabled,
      placeholder = "Search...",
      ...props
    },
    ref
  ) => {
    const hasValue = (value ?? "").length > 0;
    const showClear = !loading && clearable && hasValue;
    const showShortcut =
      !loading && !showClear && shortcut != null && shortcut.length > 0;
    const hasTrailing = loading || showClear || showShortcut;

    const clear = () => {
      onValueChange?.("");
      onClear?.();
    };

    return (
      <div className={cn("relative w-full", className)}>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          ref={ref}
          type="search"
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => onValueChange?.(e.target.value)}
          className={cn(
            "pl-9 [&::-webkit-search-cancel-button]:appearance-none",
            hasTrailing && "pr-9"
          )}
          {...props}
        />

        {loading && (
          <Loader2 className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}

        {showClear && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={clear}
            disabled={disabled}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50"
          >
            <X className="size-4" />
          </button>
        )}

        {showShortcut && (
          <span className="pointer-events-none absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
            {shortcut.map((key, i) => (
              <kbd
                key={i}
                className="rounded border px-1 text-xs leading-none text-muted-foreground"
              >
                {key}
              </kbd>
            ))}
          </span>
        )}
      </div>
    );
  }
);
SearchBox.displayName = "SearchBox";

export { SearchBox };
