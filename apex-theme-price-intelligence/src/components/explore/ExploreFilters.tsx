import { Search, X } from "lucide-react";
import { CATEGORIES, CONTINENTS, type Category, type Continent } from "@/data/products";
import { Chip } from "@/components/common/Chip";
import type { ExploreQuery } from "@/services/priceIntelligence";

interface ExploreFiltersProps {
  query: ExploreQuery;
  catalogueTotal: number;
  onChange: (patch: Partial<ExploreQuery>) => void;
}

const TYPES: ExploreQuery["type"][] = ["All", "Movers", "Losers"];

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <fieldset className="mt-5">
      <legend className="pi-eyebrow mb-2">{label}</legend>
      <div className="flex flex-wrap gap-1.5">{children}</div>
    </fieldset>
  );
}

export function ExploreFilters({ query, catalogueTotal, onChange }: ExploreFiltersProps) {
  return (
    <aside aria-label="Filters" className="pi-card w-full shrink-0 p-4 lg:w-[250px]">
      <div className="relative">
        <label htmlFor="explore-search" className="sr-only">
          Search products
        </label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-placeholder" aria-hidden />
        <input
          id="explore-search"
          type="search"
          value={query.search}
          onChange={(e) => onChange({ search: e.target.value })}
          placeholder="Search reports, categories..."
          autoComplete="off"
          className="h-10 w-full rounded-lg border border-strong bg-white pl-9 pr-8 text-sm text-ink placeholder:text-ink-placeholder focus-visible:border-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/20"
        />
        {query.search && (
          <button type="button" aria-label="Clear search" onClick={() => onChange({ search: "" })} className="absolute right-2 top-1/2 grid size-6 -translate-y-1/2 place-items-center rounded text-ink-muted hover:bg-surface-muted">
            <X className="size-3.5" />
          </button>
        )}
      </div>

      <Group label="Type">
        {TYPES.map((t) => (
          <Chip key={t} active={query.type === t} onClick={() => onChange({ type: t })}>
            {t}
          </Chip>
        ))}
      </Group>

      <Group label="Category">
        {(["All", ...CATEGORIES] as ("All" | Category)[]).map((c) => (
          <Chip key={c} active={query.category === c} onClick={() => onChange({ category: c })}>
            {c}
          </Chip>
        ))}
      </Group>

      <Group label="Continent">
        {(["All", ...CONTINENTS] as ("All" | Continent)[]).map((c) => (
          <Chip key={c} active={query.continent === c} onClick={() => onChange({ continent: c })}>
            {c}
          </Chip>
        ))}
      </Group>

      <div className="mt-6 rounded-xl bg-gradient-to-br from-header-light to-header-deep p-4 text-white">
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
