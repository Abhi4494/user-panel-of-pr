import { useId } from "react";
import { Button, SegmentedControl, cn } from "@procure-resource/ui";
import type { DisruptionType, Severity } from "@/features/price-intelligence/data/content";
import type { DisruptionFacets, DisruptionFilters as Filters } from "@/features/price-intelligence/data/disruptions";

export type DisruptionView = "table" | "map";

const TRACK = "gap-0.5 rounded-[10px] bg-[#f3f4f6] p-1 [&>button]:h-8 [&>button]:rounded-lg [&>button]:px-3 sm:[&>button]:px-[18px] [&>button]:text-[13px] [&>button]:text-ink";
const ACTIVE = "data-[state=on]:bg-brand data-[state=on]:font-bold data-[state=on]:text-white data-[state=on]:shadow-[0_2px_4px_#7847dc33]";

interface FilterSegmentsProps<T extends string> {
  label: string;
  value: "All" | T;
  options: readonly T[];
  onChange: (value: "All" | T) => void;
}

/** A labelled single-choice row ("Severity: All | Critical | High ...") built from whatever options the API lists. */
function FilterSegments<T extends string>({ label, value, options, onChange }: FilterSegmentsProps<T>) {
  const labelId = useId();
  return (
    <div className="flex flex-col gap-2">
      <span id={labelId} className="text-xs font-medium text-[#6b7382]">{label}</span>
      <SegmentedControl
        aria-labelledby={labelId}
        className={TRACK}
        value={value}
        onValueChange={(v) => onChange(v as "All" | T)}
        options={["All" as const, ...options].map((o) => ({ value: o, label: o, activeClassName: ACTIVE }))}
      />
    </div>
  );
}

const VIEW_TRACK = "gap-1 rounded-md bg-[#f3f4f6] p-1 [&>button]:h-7 [&>button]:rounded [&>button]:px-3 [&>button]:text-xs [&>button]:text-ink-muted";
const VIEW_ACTIVE = "data-[state=on]:bg-white data-[state=on]:text-ink data-[state=on]:shadow-[0_2px_2px_#7847dc33]";
const VIEW_OPTIONS = [
  { value: "table", label: "Table", activeClassName: VIEW_ACTIVE },
  { value: "map", label: "Map", activeClassName: VIEW_ACTIVE },
];

interface DisruptionFiltersProps {
  facets: DisruptionFacets | undefined;
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  view: DisruptionView;
  onViewChange: (view: DisruptionView) => void;
  onOpenMethodology: () => void;
  className?: string;
}

/** Severity and type filters, the methodology button and the Table | Map switch. */
export function DisruptionFilters({ facets, filters, onFiltersChange, view, onViewChange, onOpenMethodology, className }: DisruptionFiltersProps) {
  return (
    <div className={cn("flex flex-wrap items-end gap-x-6 gap-y-4", className)}>
      {facets && (
        <>
          <FilterSegments<Severity> label="Severity:" value={filters.severity} options={facets.severities} onChange={(severity) => onFiltersChange({ ...filters, severity })} />
          <FilterSegments<DisruptionType> label="Type" value={filters.type} options={facets.types} onChange={(type) => onFiltersChange({ ...filters, type })} />
        </>
      )}
      <div className="ml-auto flex items-center gap-4">
        <Button size="sm" className="h-8 px-3.5 text-[13px] font-semibold" onClick={onOpenMethodology} disabled={!facets}>
          View Methodology
        </Button>
        <SegmentedControl aria-label="View" className={VIEW_TRACK} value={view} onValueChange={(v) => onViewChange(v as DisruptionView)} options={VIEW_OPTIONS} />
      </div>
    </div>
  );
}
