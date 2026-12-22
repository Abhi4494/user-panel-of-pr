import { useMemo } from "react";
import { DataTable, EmptyState, type DataTableColumn } from "@procure-resource/ui";
import { ListFilter, SearchX, X } from "lucide-react";
import type { Disruption } from "@/features/price-intelligence/data/content";
import { hasActiveFilters, type DisruptionFilters } from "@/features/price-intelligence/data/disruptions";
import { formatCapacity } from "@/features/price-intelligence/lib/format";
import { SeverityBadge, StatusBadge } from "./DisruptionBadges";

/**
 * Column definitions. `key` is a field of the event, `render` only decorates it, so a new column is one more entry here
 * (the grid sorts, searches and exports from the field value). Cells with two lines are given the row's full height so
 * they centre inside the grid's fixed-height cell.
 */
const COLUMNS: DataTableColumn<Disruption>[] = [
  {
    key: "facility",
    header: "Facility",
    flex: 2,
    render: (d) => (
      <div className="flex min-h-[54px] flex-col justify-center leading-tight">
        <span className="truncate text-[13px] font-semibold text-ink">{d.facility}</span>
        <span className="truncate text-[11px] text-ink-muted">{d.operator}</span>
      </div>
    ),
  },
  { key: "region", header: "Region", width: 140 },
  { key: "type", header: "Type", width: 120 },
  // Alphabetical order would put "High" before "Medium" and "Low" before both, so the grid keeps the feed's own order.
  { key: "severity", header: "Severity", width: 130, sortable: false, render: (d) => <SeverityBadge severity={d.severity} /> },
  { key: "product", header: "Product", width: 150 },
  { key: "volumeKtpa", header: "Capacity", width: 130, align: "right", render: (d) => formatCapacity(d.volumeKtpa) },
  { key: "status", header: "Status", width: 130, render: (d) => <StatusBadge status={d.status} /> },
];

interface DisruptionTableProps {
  items: Disruption[];
  filters: DisruptionFilters;
  onClearFilters: () => void;
  /** "View on map" in a row. */
  onShowOnMap: (item: Disruption) => void;
}

/** The table view: the library `DataTable` fed with the (already filtered) events. */
export function DisruptionTable({ items, filters, onClearFilters, onShowOnMap }: DisruptionTableProps) {
  const filtered = hasActiveFilters(filters);

  const rowActions = useMemo(
    () => (d: Disruption) => (
      <button type="button" onClick={() => onShowOnMap(d)} className="rounded-md px-2.5 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-subtle focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/40">
        View on map
      </button>
    ),
    [onShowOnMap],
  );

  return (
    <section aria-label="Disruption table">
      <DataTable<Disruption>
        columns={COLUMNS}
        data={items}
        getRowId={(d) => d.id}
        title="Disruptions"
        searchPlaceholder="Search disruptions…"
        exportFileName="market-disruptions.csv"
        pageSize={10}
        rowActions={rowActions}
        toolbarActions={
          <span className="inline-flex items-center gap-1.5 rounded-md bg-brand-subtle px-2.5 py-1.5 text-xs font-medium text-brand-deep">
            <ListFilter className="size-3.5 text-brand" aria-hidden />
            Severity: {filters.severity} · Type: {filters.type}
            {filtered && (
              <button type="button" aria-label="Clear filters" onClick={onClearFilters} className="-mr-1 grid size-4 place-items-center rounded text-brand hover:bg-white/60">
                <X className="size-3" aria-hidden />
              </button>
            )}
          </span>
        }
        emptyState={<EmptyState icon={SearchX} title="No disruptions match these filters" description="Try a different severity or type." actionLabel={filtered ? "Clear filters" : undefined} onAction={onClearFilters} />}
      />
    </section>
  );
}
