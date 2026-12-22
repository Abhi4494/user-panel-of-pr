import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import {
  ModuleRegistry,
  AllCommunityModule,
  themeQuartz,
  type ColDef,
  type GridApi,
  type GridReadyEvent,
  type ICellRendererParams,
} from "ag-grid-community";
import { Download } from "lucide-react";

import { cn } from "@/shared-ui/lib/utils";
import { Button } from "@/shared-ui/components/ui/button";
import { SearchBox } from "@/shared-ui/components/ui/search-box";
import { Pagination } from "@/shared-ui/components/ui/pagination";
import { EmptyState } from "@/shared-ui/components/feedback/EmptyState";

// AG Grid is only needed when a DataTable actually renders. Keep its module
// registration and brand theme OUT of this module's top level — computed lazily,
// once — so consumers that never render a DataTable (e.g. an app importing only
// PageLoader) can tree-shake AG Grid out of their bundle entirely, instead of
// being forced to install ag-grid-community. A top-level side effect here would
// block that tree-shaking and break those consumers' builds.
let _agGrid: { theme: ReturnType<typeof themeQuartz.withParams> } | null = null;
function getAgGrid() {
  if (!_agGrid) {
    // AG Grid Community modules (client row model, pagination, CSV export, …). Register once.
    ModuleRegistry.registerModules([AllCommunityModule]);
    // Brand-themed AG Grid theme (Theming API — no CSS import, no CDN).
    _agGrid = {
      theme: themeQuartz.withParams({
        accentColor: "#7847DC",
        fontFamily: "inherit",
        fontSize: 14,
        foregroundColor: "#111827",
        borderColor: "#E5E7EB",
        headerBackgroundColor: "#F9FAFB",
        headerTextColor: "#6B7280",
        headerFontWeight: 600,
        headerHeight: 44,
        rowHeight: 56,
        oddRowBackgroundColor: "#FFFFFF",
        rowHoverColor: "#F6F3FD",
        selectedRowBackgroundColor: "#EEE7FC",
        cellHorizontalPadding: 16,
        wrapperBorderRadius: 12,
        wrapperBorder: false,
        columnBorder: false,
      }),
    };
  }
  return _agGrid;
}

export type SortDirection = "asc" | "desc";

export interface DataTableColumn<T> {
  /** Field key on the row (also the colId). */
  key: string;
  /** Header label (string). */
  header: string;
  /** Custom cell renderer. */
  render?: (row: T) => React.ReactNode;
  sortable?: boolean;
  width?: number;
  flex?: number;
  align?: "left" | "right" | "center";
  /** Disable the quick-filter on this column. */
  filterable?: boolean;
}

/** @deprecated AG Grid manages sort internally; kept for API compatibility. */
export interface DataTableSort {
  key: string;
  direction: SortDirection;
}

/** @deprecated AG Grid manages pagination internally; pass `pageSize` instead. */
export interface DataTablePagination {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  getRowId?: (row: T) => string;
  /** Toolbar title (left of the count). */
  title?: React.ReactNode;
  /** Show the quick-filter search box. Default true. */
  searchable?: boolean;
  searchPlaceholder?: string;
  /** Show the Export CSV button. Default true. */
  exportable?: boolean;
  exportFileName?: string;
  /** Right-aligned toolbar slot (e.g. filter chips, a primary action). */
  toolbarActions?: React.ReactNode;
  /** Per-row action cell (pinned right). */
  rowActions?: (row: T) => React.ReactNode;
  /** Rows per page. Default 20. */
  pageSize?: number;
  pageSizeOptions?: number[];
  isLoading?: boolean;
  emptyState?: React.ReactNode;
  onRowClick?: (row: T) => void;
  /** Fixed grid height in px. Omit for auto-height (grows to rows). */
  height?: number;
  className?: string;
  /** @deprecated sort is managed by AG Grid. */
  sort?: DataTableSort;
  /** @deprecated use the built-in pagination (`pageSize`). */
  pagination?: DataTablePagination;
}

function DataTableInner<T>({
  columns,
  data,
  getRowId,
  title,
  searchable = true,
  searchPlaceholder = "Search…",
  exportable = true,
  exportFileName = "export.csv",
  toolbarActions,
  rowActions,
  pageSize = 20,
  pageSizeOptions = [10, 20, 50, 100],
  isLoading = false,
  emptyState,
  onRowClick,
  height,
  className,
}: DataTableProps<T>) {
  // Lazily register AG Grid modules + resolve the brand theme on first render.
  const brandGridTheme = getAgGrid().theme;
  const [api, setApi] = React.useState<GridApi<T> | null>(null);
  const [quickFilter, setQuickFilter] = React.useState("");
  const [pg, setPg] = React.useState({ page: 1, totalPages: 1, pageSize, rowCount: data.length });

  const syncPagination = React.useCallback((a: GridApi<T>) => {
    setPg({
      page: a.paginationGetCurrentPage() + 1,
      totalPages: a.paginationGetTotalPages(),
      pageSize: a.paginationGetPageSize(),
      rowCount: a.paginationGetRowCount(),
    });
  }, []);

  const colDefs = React.useMemo<ColDef<T>[]>(() => {
    const base: ColDef<T>[] = columns.map((col) => ({
      colId: col.key,
      field: col.key as never,
      headerName: col.header,
      sortable: col.sortable ?? true,
      width: col.width,
      flex: col.width ? undefined : (col.flex ?? 1),
      getQuickFilterText: col.filterable === false ? () => "" : undefined,
      cellClass:
        col.align === "right" ? "ag-right-aligned-cell" : col.align === "center" ? "text-center" : undefined,
      headerClass: col.align === "right" ? "ag-right-aligned-header" : undefined,
      cellRenderer: col.render
        ? (p: ICellRendererParams<T>) => (p.data ? col.render!(p.data) : null)
        : undefined,
    }));
    if (rowActions) {
      base.push({
        colId: "__actions",
        headerName: "",
        pinned: "right",
        width: 140,
        sortable: false,
        resizable: false,
        suppressMovable: true,
        cellClass: "ag-right-aligned-cell",
        cellRenderer: (p: ICellRendererParams<T>) => (p.data ? rowActions(p.data) : null),
      });
    }
    return base;
  }, [columns, rowActions]);

  const onGridReady = (e: GridReadyEvent<T>) => {
    setApi(e.api);
    syncPagination(e.api);
  };

  if (!isLoading && data.length === 0) {
    return (
      <div className={cn("rounded-xl border border-divider bg-card", className)}>
        {(title || searchable || toolbarActions) && (
          <Toolbar
            title={title}
            count={0}
            searchable={searchable}
            searchPlaceholder={searchPlaceholder}
            quickFilter={quickFilter}
            setQuickFilter={setQuickFilter}
            exportable={false}
            onExport={() => {}}
            toolbarActions={toolbarActions}
          />
        )}
        {emptyState ?? <EmptyState title="No results" description="Nothing matches the current view." />}
      </div>
    );
  }

  return (
    <div className={cn("pr-datatable overflow-hidden rounded-xl border border-divider bg-card", className)}>
      <Toolbar
        title={title}
        count={data.length}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        quickFilter={quickFilter}
        setQuickFilter={setQuickFilter}
        exportable={exportable}
        onExport={() => api?.exportDataAsCsv({ fileName: exportFileName })}
        toolbarActions={toolbarActions}
      />
      <div style={height ? { height } : undefined}>
        <AgGridReact<T>
          theme={brandGridTheme}
          rowData={data}
          columnDefs={colDefs}
          getRowId={getRowId ? (p) => getRowId(p.data) : undefined}
          quickFilterText={quickFilter}
          pagination
          suppressPaginationPanel
          paginationPageSize={pg.pageSize}
          domLayout={height ? "normal" : "autoHeight"}
          loading={isLoading}
          onGridReady={onGridReady}
          onPaginationChanged={(e) => syncPagination(e.api)}
          onModelUpdated={(e) => syncPagination(e.api)}
          onRowClicked={onRowClick ? (e) => e.data && onRowClick(e.data) : undefined}
          defaultColDef={{ resizable: true, suppressHeaderMenuButton: true }}
          rowClass={onRowClick ? "cursor-pointer" : undefined}
        />
      </div>
      {/* Custom footer: our rows-per-page Select + numbered page jump (consistent with Pagination). */}
      <div className="border-t border-divider px-4 py-3">
        <Pagination
          variant="rows"
          page={pg.page}
          pageSize={pg.pageSize}
          total={pg.rowCount}
          totalPages={pg.totalPages}
          pageSizeOptions={pageSizeOptions}
          onPageChange={(p) => api?.paginationGoToPage(p - 1)}
          onPageSizeChange={(n) => api?.setGridOption("paginationPageSize", n)}
        />
      </div>
    </div>
  );
}

interface ToolbarProps {
  title?: React.ReactNode;
  count: number;
  searchable: boolean;
  searchPlaceholder: string;
  quickFilter: string;
  setQuickFilter: (v: string) => void;
  exportable: boolean;
  onExport: () => void;
  toolbarActions?: React.ReactNode;
}

function Toolbar({
  title, count, searchable, searchPlaceholder, quickFilter, setQuickFilter, exportable, onExport, toolbarActions,
}: ToolbarProps) {
  return (
    <div className="flex flex-wrap items-center gap-3 border-b border-divider px-4 py-3">
      <div className="flex items-center gap-2">
        {title && <span className="text-base font-semibold text-foreground">{title}</span>}
        <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">{count}</span>
      </div>
      <div className="ml-auto flex items-center gap-2">
        {toolbarActions}
        {searchable && (
          <div className="w-56">
            <SearchBox value={quickFilter} onValueChange={setQuickFilter} placeholder={searchPlaceholder} />
          </div>
        )}
        {exportable && (
          <Button variant="outline" size="sm" onClick={onExport}>
            <Download className="size-4" />
            Export CSV
          </Button>
        )}
      </div>
    </div>
  );
}

const DataTable = DataTableInner as <T>(props: DataTableProps<T>) => React.ReactElement;

export { DataTable };
