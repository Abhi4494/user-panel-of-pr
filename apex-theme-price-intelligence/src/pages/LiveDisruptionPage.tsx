import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { EmptyState, Skeleton } from "@procure-resource/ui";
import { PRODUCTS } from "@/data/products";
import type { Disruption } from "@/data/content";
import { NO_FILTERS, filterDisruptions, type DisruptionFilters as Filters } from "@/data/disruptions";
import { getDisruptionFeed } from "@/services/priceIntelligence";
import { useAsync } from "@/lib/useAsync";
import { paths } from "@/lib/paths";
import { PageTitle } from "@/components/common/PageTitle";
import { LiveBadge } from "@/components/disruption/DisruptionBadges";
import { DisruptionFilters, type DisruptionView } from "@/components/disruption/DisruptionFilters";
import { DisruptionKpis } from "@/components/disruption/DisruptionKpis";
import { DisruptionMap } from "@/components/disruption/DisruptionMap";
import { MethodologyDialog } from "@/components/disruption/MethodologyDialog";

// The table view is the only user of the library's grid (AG Grid, about 1 MB), so it loads when someone opens it.
const DisruptionTable = lazy(() => import("@/components/disruption/DisruptionTable").then((m) => ({ default: m.DisruptionTable })));

/** The price-trend page of the product an event is about, when the catalogue has it. */
function productPath(d: Disruption): string | undefined {
  const product = PRODUCTS.find((p) => p.name.toLowerCase() === d.product.toLowerCase());
  return product && paths.product(product.slug);
}

/** Market Disruptions: KPIs, filters and a map or table, all rendered from one `getDisruptionFeed()` response. */
export function LiveDisruptionPage() {
  const [reload, setReload] = useState(0);
  const { data: feed, error } = useAsync(getDisruptionFeed, [reload]);
  const [filters, setFilters] = useState<Filters>(NO_FILTERS);
  const [view, setView] = useState<DisruptionView>("map");
  const [methodologyOpen, setMethodologyOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Open the most severe event's card once the first feed arrives (the feed is sorted most severe first).
  const opened = useRef(false);
  useEffect(() => {
    if (feed && !opened.current) {
      opened.current = true;
      setSelectedId(feed.items[0]?.id ?? null);
    }
  }, [feed]);

  const items = useMemo(() => filterDisruptions(feed?.items ?? [], filters), [feed, filters]);
  const clearFilters = useCallback(() => setFilters(NO_FILTERS), []);
  const showOnMap = useCallback((d: Disruption) => {
    setSelectedId(d.id);
    setView("map");
  }, []);

  return (
    <div className="w-full p-4 sm:p-6">
      <PageTitle title="Market Disruptions" subtitle="Plant outages, turnarounds and supply events across regions" badge={<LiveBadge />} />

      <div className="flex flex-col gap-5">
        <DisruptionKpis kpis={feed?.kpis} />
        <DisruptionFilters
          facets={feed?.facets}
          filters={filters}
          onFiltersChange={setFilters}
          view={view}
          onViewChange={setView}
          onOpenMethodology={() => setMethodologyOpen(true)}
        />

        {error ? (
          <div className="rounded-xl border border-divider bg-white">
            <EmptyState title="Couldn't load disruptions" description={error.message} actionLabel="Try again" onAction={() => setReload((n) => n + 1)} />
          </div>
        ) : !feed ? (
          <Skeleton className="aspect-[1440/568] min-h-[320px] rounded-xl" />
        ) : view === "map" ? (
          <DisruptionMap
            items={items}
            selectedId={selectedId}
            onSelect={setSelectedId}
            severities={feed.facets.severities}
            maxScore={feed.methodology.maxScore}
            detailPath={productPath}
            onClearFilters={clearFilters}
          />
        ) : (
          <Suspense fallback={<Skeleton className="h-[420px] rounded-xl" />}>
            <DisruptionTable items={items} filters={filters} onClearFilters={clearFilters} onShowOnMap={showOnMap} />
          </Suspense>
        )}
      </div>

      {feed && <MethodologyDialog open={methodologyOpen} onOpenChange={setMethodologyOpen} methodology={feed.methodology} />}
    </div>
  );
}
