import { Search } from "lucide-react";
import { Chip } from "@/features/price-intelligence/components/common/Chip";
import type { ExploreFilterOptions, ExploreQuery } from "@/features/price-intelligence/services/priceIntelligence";

interface ExploreFiltersProps {
  query: ExploreQuery;
  catalogueTotal: number;
  options: ExploreFilterOptions | undefined;
  onChange: (patch: Partial<ExploreQuery>) => void;
  /** Open the Search Products panel (it takes the place of the filters and the grid). */
  onOpenSearch: () => void;
}

const TYPES: ExploreQuery["type"][] = ["All", "Movers", "Losers"];

// Type values follow the reference app's Explore filters: section label 12/700 uppercase (0.3px), pills 11/500.
const chipText = "text-[11px] font-medium leading-normal";

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-muted">{label}</legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

export function ExploreFilters({ query, catalogueTotal, options, onChange, onOpenSearch }: ExploreFiltersProps) {
  return (
    <aside aria-label="Filters" className="pi-card w-full shrink-0 p-4 lg:w-[250px]">
      <div className="relative">
        {/* Focusing or clicking the field opens the Search Products panel, which takes over the typing. */}
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
        <input
          id="explore-search"
          type="search"
          value=""
          onChange={() => undefined}
          onFocus={onOpenSearch}
          onClick={onOpenSearch}
          aria-label="Search products"
          aria-haspopup="dialog"
          placeholder="Search products..."
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-strong bg-white pl-9 pr-3 text-sm text-ink placeholder:text-ink-placeholder hover:border-brand/40 focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20"
        />
      </div>

      <Group label="Type">
        {TYPES.map((t) => (
          <Chip key={t} className={chipText} active={query.type === t} onClick={() => onChange({ type: t })}>
            {t}
          </Chip>
        ))}
      </Group>

      <Group label="Category">
        {[{ id: "All", name: "All" }, ...(options?.categories ?? [])].map((c) => (
          <Chip key={c.id} className={chipText} active={query.category === c.id} onClick={() => onChange({ category: c.id })}>
            {c.name}
          </Chip>
        ))}
      </Group>

      <fieldset className="mt-5">
        <legend className="mb-2 text-xs font-bold uppercase tracking-wide text-ink-muted">Location</legend>
        <select
          aria-label="Location"
          value={query.location}
          onChange={(e) => onChange({ location: e.target.value })}
          className="h-9 w-full rounded-lg border border-strong bg-white px-2 text-sm text-ink focus-visible:border-brand focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/20"
        >
          <option value="All">All locations</option>
          {(options?.locations ?? []).map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
        </select>
      </fieldset>

      <div className="mt-6 rounded-xl bg-linear-to-br/srgb from-header-light to-header-deep p-4 text-white">
        <p className="text-[10px] font-bold uppercase tracking-widest text-white/70">Pro plan</p>
        <p className="mt-1 text-base font-bold leading-snug">Unlock all {catalogueTotal} commodities</p>
        <p className="mt-1 text-xs leading-relaxed text-white/75">Plus historical data, alerts, and custom watchlists.</p>
        <button type="button" className="mt-3 w-full rounded-lg bg-white py-2 text-sm font-semibold text-brand-deep transition-colors hover:bg-lavender">
          Upgrade →
        </button>
      </div>
    </aside>
  );
}
