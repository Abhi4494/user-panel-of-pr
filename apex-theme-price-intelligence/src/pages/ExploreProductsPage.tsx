import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Skeleton } from "@procure-resource/ui";
import { PageTitle } from "@/components/common/PageTitle";
import { PageNav } from "@/components/common/PageNav";
import { ExploreFilters } from "@/components/explore/ExploreFilters";
import { SearchProductsPanel } from "@/components/explore/SearchProductsPanel";
import { LockedProductCard, ProductCard } from "@/components/explore/ProductCard";
import { listProducts, type ExploreQuery } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";

const PAGE_SIZE = 12;

export function ExploreProductsPage() {
  const [params] = useSearchParams();
  const [query, setQuery] = useState<ExploreQuery>({
    search: params.get("q") ?? "",
    type: "All",
    category: "All",
    continent: "All",
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const [searchOpen, setSearchOpen] = useState(false);

  const { data, loading } = useAsync(() => listProducts(query), [query]);
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (query.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(query.page * PAGE_SIZE, total);

  // Any filter change returns to page 1.
  const update = (patch: Partial<ExploreQuery>) => setQuery((q) => ({ ...q, ...patch, page: patch.page ?? 1 }));

  // While the search panel is open it takes the place of the title, the filters and the grid. Closing returns the focus
  // to the search field that opened it.
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (wasOpen.current && !searchOpen) document.getElementById("explore-search")?.focus();
    wasOpen.current = searchOpen;
  }, [searchOpen]);

  if (searchOpen) {
    return (
      <div className="w-full p-4 sm:p-6">
        <SearchProductsPanel onClose={closeSearch} initialText={query.search} />
      </div>
    );
  }

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="Price Analysis" subtitle="Browse and track commodity prices across categories and regions" />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <ExploreFilters query={query} catalogueTotal={data?.catalogueTotal ?? 0} onChange={update} onOpenSearch={() => setSearchOpen(true)} />

        <section aria-label="Commodities" className="min-w-0 flex-1">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {loading && !data
              ? Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-[92px] rounded-xl" />)
              : data?.items.map((p) => (p.locked ? <LockedProductCard key={p.id} product={p} /> : <ProductCard key={p.id} product={p} />))}
          </div>

          {!loading && total === 0 && (
            <div className="pi-card mt-3 grid place-items-center gap-1 p-10 text-center">
              <p className="text-sm font-semibold text-ink">No commodities match these filters</p>
              <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={() => update({ search: "", type: "All", category: "All", continent: "All" })}>
                Clear all filters
              </button>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs leading-normal text-ink-muted" aria-live="polite">
              Showing {from}–{to} of {total} commodities
            </p>
            <PageNav page={query.page} totalPages={totalPages} onChange={(page) => update({ page })} />
          </div>
        </section>
      </div>
    </div>
  );
}
