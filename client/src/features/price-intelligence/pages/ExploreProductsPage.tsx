import { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Skeleton } from "@procure-resource/ui";
import { PageTitle } from "@/features/price-intelligence/components/common/PageTitle";
import { Notice } from "@/features/price-intelligence/components/common/Notice";
import { RequestProductDialog } from "@/features/price-intelligence/components/account/RequestProductDialog";
import { PageNav } from "@/features/price-intelligence/components/common/PageNav";
import { ExploreFilters } from "@/features/price-intelligence/components/explore/ExploreFilters";
import { SearchProductsPanel } from "@/features/price-intelligence/components/explore/SearchProductsPanel";
import { LockedProductCard, ProductCard } from "@/features/price-intelligence/components/explore/ProductCard";
import { getExploreFilters, listProducts, type ExploreItem, type ExploreQuery } from "@/features/price-intelligence/services/priceIntelligence";
import { useAsync } from "@/features/price-intelligence/lib/useAsync";

const PAGE_SIZE = 12;

export function ExploreProductsPage() {
  const [params, setParams] = useSearchParams();
  // Text typed in the top bar search arrives as ?q=: it opens the Search Products panel with that text.
  const urlText = params.get("q") ?? "";
  // ?panel=1 (a click on the Dashboard search box) opens the panel with nothing typed yet.
  const urlPanel = params.get("panel") === "1";
  const [query, setQuery] = useState<ExploreQuery>({
    search: "",
    type: "All",
    category: "All",
    location: "All",
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const [requested, setRequested] = useState<ExploreItem | null>(null);
  const [requestDone, setRequestDone] = useState("");
  const [searchOpen, setSearchOpen] = useState(urlText !== "" || urlPanel);
  const [panelText, setPanelText] = useState(urlText);
  const handledText = useRef(urlText);
  const handledPanel = useRef(urlPanel);
  useEffect(() => {
    if (urlPanel && !handledPanel.current) {
      handledPanel.current = true;
      setPanelText("");
      setSearchOpen(true);
    }
  }, [urlPanel]);
  useEffect(() => {
    if (urlText !== "" && urlText !== handledText.current) {
      handledText.current = urlText;
      setPanelText(urlText);
      setSearchOpen(true);
    }
  }, [urlText]);

  const { data, loading, error } = useAsync(() => listProducts(query), [query]);
  const options = useAsync(getExploreFilters, []).data;
  const total = data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const from = total === 0 ? 0 : (query.page - 1) * PAGE_SIZE + 1;
  const to = Math.min(query.page * PAGE_SIZE, total);

  // Any filter change returns to page 1.
  const update = (patch: Partial<ExploreQuery>) => setQuery((q) => ({ ...q, ...patch, page: patch.page ?? 1 }));

  // While the search panel is open it takes the place of the title, the filters and the grid.
  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    // Forget the top bar text so the same text can open the panel again.
    handledText.current = "";
    handledPanel.current = false;
    setParams((p) => { p.delete("q"); p.delete("panel"); return p; }, { replace: true });
  }, [setParams]);
  if (searchOpen) {
    return (
      <div className="w-full p-4 sm:p-6">
        <SearchProductsPanel onClose={closeSearch} initialText={panelText} />
      </div>
    );
  }

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="Price Analysis" subtitle="Browse and track commodity prices across categories and regions" />

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <ExploreFilters query={query} catalogueTotal={data?.catalogueTotal ?? 0} options={options} onChange={update} onOpenSearch={() => { setPanelText(""); setSearchOpen(true); }} />

        <section aria-label="Commodities" className="min-w-0 flex-1">
          {requestDone && <Notice kind="success" className="mb-3">{requestDone}</Notice>}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {loading && !data
              ? Array.from({ length: 9 }, (_, i) => <Skeleton key={i} className="h-[92px] rounded-xl" />)
              : data?.items.map((p) => (p.locked ? <LockedProductCard key={p.id} product={p} onRequest={setRequested} /> : <ProductCard key={p.id} product={p} />))}
          </div>

          {error && !data && <p className="pi-card mb-3 p-4 text-sm text-red-700" role="alert">Could not load products right now. Please try again.</p>}
          {!loading && !error && total === 0 && (
            <div className="pi-card mt-3 grid place-items-center gap-1 p-10 text-center">
              <p className="text-sm font-semibold text-ink">No commodities match these filters</p>
              <button type="button" className="text-sm font-medium text-brand hover:underline" onClick={() => update({ search: "", type: "All", category: "All", location: "All" })}>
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
      <RequestProductDialog open={requested !== null} onOpenChange={(open) => !open && setRequested(null)} onRaised={setRequestDone} initialProduct={requested ? { id: Number(requested.id), name: requested.name } : undefined} />
    </div>
  );
}
