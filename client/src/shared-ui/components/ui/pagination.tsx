import * as React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Button } from "./button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";

/**
 * Pagination — 4 patterns via `variant`, all on the one contract:
 *  - 'numbered' (default)  page-number buttons (active = bg-primary text-primary-foreground)
 *                          flanked by chevron icon buttons, with ellipsis.
 *  - 'simple'              Prev / Next buttons (restored Button, variant outline, size sm).
 *  - 'rows'                Rows-per-page Select + "A–B of T" label + numbered buttons.
 *  - 'minimal'             ChevronLeft / ChevronRight icon buttons (Button ghost, size icon).
 *
 * Page buttons: h-9 min-w-9 px-3 text-sm rounded-md. Controlled via `page` + `onPageChange`.
 */
export type PaginationVariant = "numbered" | "simple" | "rows" | "minimal";

export interface PaginationProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: PaginationVariant;
  page: number;
  pageSize?: number;
  total?: number;
  totalPages?: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

const DOTS = "dots" as const;

/** Build the page list with leading/trailing ellipsis around the active page. */
function buildPageRange(
  current: number,
  last: number
): Array<number | typeof DOTS> {
  if (last <= 7) {
    return Array.from({ length: last }, (_, i) => i + 1);
  }
  const range: Array<number | typeof DOTS> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(last - 1, current + 1);

  if (start > 2) range.push(DOTS);
  for (let p = start; p <= end; p += 1) range.push(p);
  if (end < last - 1) range.push(DOTS);

  range.push(last);
  return range;
}

function resolveTotalPages(
  props: Pick<PaginationProps, "totalPages" | "total" | "pageSize">
): number {
  if (props.totalPages != null) return Math.max(1, props.totalPages);
  if (props.total != null && props.pageSize != null && props.pageSize > 0) {
    return Math.max(1, Math.ceil(props.total / props.pageSize));
  }
  return 1;
}

const NumberedButtons: React.FC<{
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}> = ({ page, totalPages, onPageChange }) => (
  <div className="flex items-center gap-1">
    {buildPageRange(page, totalPages).map((entry, index) =>
      entry === DOTS ? (
        <span
          key={`dots-${index}`}
          className="inline-flex h-9 min-w-9 items-center justify-center px-3 text-sm text-muted-foreground"
          aria-hidden="true"
        >
          …
        </span>
      ) : (
        <Button
          key={entry}
          type="button"
          variant={entry === page ? "default" : "ghost"}
          size="sm"
          aria-current={entry === page ? "page" : undefined}
          onClick={() => onPageChange(entry)}
          className="h-9 min-w-9 px-3 text-sm"
        >
          {entry}
        </Button>
      )
    )}
  </div>
);
NumberedButtons.displayName = "NumberedButtons";

const Pagination = React.forwardRef<HTMLDivElement, PaginationProps>(
  (
    {
      variant = "numbered",
      page,
      pageSize,
      total,
      totalPages,
      onPageChange,
      onPageSizeChange,
      pageSizeOptions = [10, 20, 50, 100],
      className,
      ...props
    },
    ref
  ) => {
    const lastPage = resolveTotalPages({ totalPages, total, pageSize });
    const canPrev = page > 1;
    const canNext = page < lastPage;
    const goPrev = () => {
      if (canPrev) onPageChange(page - 1);
    };
    const goNext = () => {
      if (canNext) onPageChange(page + 1);
    };

    if (variant === "minimal") {
      return (
        <div
          ref={ref}
          className={cn("flex items-center gap-1", className)}
          {...props}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Previous page"
            onClick={goPrev}
            disabled={!canPrev}
          >
            <ChevronLeft />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Next page"
            onClick={goNext}
            disabled={!canNext}
          >
            <ChevronRight />
          </Button>
        </div>
      );
    }

    if (variant === "simple") {
      return (
        <div
          ref={ref}
          className={cn("flex items-center gap-2", className)}
          {...props}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={goPrev}
            disabled={!canPrev}
          >
            Prev
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={goNext}
            disabled={!canNext}
          >
            Next
          </Button>
        </div>
      );
    }

    if (variant === "rows") {
      const from =
        total != null && pageSize != null
          ? total === 0
            ? 0
            : (page - 1) * pageSize + 1
          : null;
      const to =
        total != null && pageSize != null
          ? Math.min(page * pageSize, total)
          : null;

      return (
        <div
          ref={ref}
          className={cn(
            "flex flex-wrap items-center justify-between gap-4",
            className
          )}
          {...props}
        >
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Rows per page</span>
            <Select
              value={pageSize != null ? String(pageSize) : undefined}
              onValueChange={(v) => onPageSizeChange?.(Number(v))}
            >
              <SelectTrigger className="h-9 w-[72px]">
                <SelectValue placeholder="—" />
              </SelectTrigger>
              <SelectContent>
                {pageSizeOptions.map((option) => (
                  <SelectItem key={option} value={String(option)}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center gap-4">
            {from != null && to != null && total != null && (
              <span className="text-sm text-muted-foreground">
                {from}–{to} of {total}
              </span>
            )}
            <NumberedButtons
              page={page}
              totalPages={lastPage}
              onPageChange={onPageChange}
            />
          </div>
        </div>
      );
    }

    // variant === "numbered"
    return (
      <div
        ref={ref}
        className={cn("flex items-center gap-1", className)}
        {...props}
      >
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Previous page"
          onClick={goPrev}
          disabled={!canPrev}
        >
          <ChevronLeft />
        </Button>
        <NumberedButtons
          page={page}
          totalPages={lastPage}
          onPageChange={onPageChange}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Next page"
          onClick={goNext}
          disabled={!canNext}
        >
          <ChevronRight />
        </Button>
      </div>
    );
  }
);
Pagination.displayName = "Pagination";

export { Pagination };
