import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/components/ui/Link';
import { NotSubscribedError, getProductData } from '@/features/product-graph/api/getProductData';
import { getExtraSeriesData } from '@/features/product-graph/api/getExtraSeriesData';
import { getSavedGraphs, type SavedGraph } from '@/features/product-graph/api/getSavedGraphs';
import { updateGraph } from '@/features/product-graph/api/saveGraph';
import { showToast } from '@/components/ui/Toaster';
import { SaveGraphDialog } from '@/features/product-graph/components/SaveGraphDialog';
import { ChartNoteDialog } from '@/features/product-graph/components/ChartNoteDialog';
import { PriceAlertDialog } from '@/features/product-graph/components/PriceAlertDialog';
import { ChartInfoDialog } from '@/features/product-graph/components/ChartInfoDialog';
import { ChartFilterDialog } from '@/features/product-graph/components/ChartFilterDialog';
import { AddSeriesDialog, type AddSeriesEntry } from '@/features/product-graph/components/AddSeriesDialog';
import { GraphUnavailableCard } from '@/features/product-graph/components/GraphUnavailableCard';
import { NotSubscribedCard } from '@/features/product-graph/components/NotSubscribedCard';
import { InsightsTabs } from '@/features/product-graph/components/InsightsTabs';
import { savedGraphTabs } from '@/features/product-graph/lib/savedGraphTabs';
import { PriceSummaryPanel } from '@/features/product-graph/components/PriceSummaryPanel';
import { ProductGraphCard } from '@/features/product-graph/components/ProductGraphCard';
import { useAsync } from '@/hooks/useAsync';
import type { ExtraSeriesEntry } from '@/features/product-graph/components/PriceChart';
import type { ChartFilters, PointNote } from '@/features/product-graph/types';
import type { RouteParams } from '@/routes/routeTypes';

const skeleton = 'animate-pulse rounded-xl bg-dash-surface motion-reduce:animate-none';
const backLink = 'mt-3 inline-block text-sm font-semibold text-dash-outline hover:underline focus-visible:outline-2 focus-visible:outline-dash-accent';

function SavedGraphView({ savedGraph }: { savedGraph: SavedGraph & { slug: string } }) {
  const filterKey = String(savedGraph.graphDashboardId);
  const [chosen, setChosen] = useState<{ key: string; filters: ChartFilters }>();
  const defaultFilters: ChartFilters = { location: savedGraph.locationShortName ?? '', currency: savedGraph.currency ?? '', unitId: savedGraph.unitId ?? '' };
  const filters: ChartFilters = chosen && chosen.key === filterKey ? chosen.filters : defaultFilters;

  const [filtersOpen, setFiltersOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [alertOpen, setAlertOpen] = useState(false);
  const [saveOpen, setSaveOpen] = useState(false);
  const [addOpen, setAddOpen] = useState(false);
  const [extraSeries, setExtraSeries] = useState<ExtraSeriesEntry[]>([]);
  // "Add Note" text: starts from the note saved with the graph; the Update button saves a changed one.
  const [noteOpen, setNoteOpen] = useState(false);
  const [note, setNote] = useState(savedGraph.note ?? '');
  // Notes pinned to points (saved ones first): click a line's hover marker to add one, click a note to remove it (as on .NET).
  const [pointNotes, setPointNotes] = useState<PointNote[]>(savedGraph.pointNotes ?? []);
  const [pointTarget, setPointTarget] = useState<{ series: number; x: number; y: number } | null>(null);

  const load = useCallback(
    () => getProductData(savedGraph.slug, filters),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [savedGraph.slug, filters.location, filters.currency, filters.unitId],
  );
  const product = useAsync(load);
  const notSubscribed = product.error instanceof NotSubscribedError;

  // Load all non-default saved series once on mount
  useEffect(() => {
    const extras = (savedGraph.series ?? []).filter((s) => !s.isDefault && s.slug && s.locationShortName);
    if (!extras.length) return;
    const unitId = savedGraph.unitId ?? '';
    const currency = savedGraph.currency ?? '';
    Promise.all(
      extras.map((s) =>
        getExtraSeriesData(s.slug!, s.locationShortName!, unitId, currency).then((points) => ({
          label: `${s.productName ?? s.slug}(${s.locationName ?? s.locationShortName})`,
          points,
          productId: s.productId ?? undefined,
          locationId: s.locationId ?? undefined,
        } satisfies ExtraSeriesEntry)),
      ),
    // Saved series are kept even without data, so the Update button saves them back instead of dropping them.
    ).then((loaded) => setExtraSeries(loaded));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [savedGraph.graphDashboardId]);

  const [updating, setUpdating] = useState(false);
  async function handleUpdate() {
    if (!product.data || updating) return;
    setUpdating(true);
    try {
      await updateGraph(Number(savedGraph.graphDashboardId), product.data.graph, product.data.info, extraSeries, note, pointNotes);
      showToast('success', 'Graph updated successfully');
    } catch (error) {
      showToast('error', error instanceof Error ? error.message : 'We could not update this graph right now. Please try again.');
    } finally {
      setUpdating(false);
    }
  }

  async function handleAddSeries(entries: AddSeriesEntry[]) {
    setAddOpen(false);
    if (!product.data) return;
    const { unitId, currency } = product.data.graph.filters;
    const fetched = await Promise.all(
      entries.map(async (entry) => {
        const points = await getExtraSeriesData(entry.slug, entry.locationShortName, unitId, currency);
        return {
          label: `${entry.productName} (${entry.locationName})`,
          points,
          productId: entry.productId,
          locationId: entry.locationId,
        } satisfies ExtraSeriesEntry;
      }),
    );
    setExtraSeries((prev) => [...prev, ...fetched.filter((s) => s.points.length > 0)]);
  }

  if (notSubscribed) return <NotSubscribedCard target={product.error instanceof NotSubscribedError ? product.error.target : undefined} />;

  if (product.error) {
    return (
      <div role="alert" className="mx-auto max-w-280 rounded-xl bg-dash-surface p-8 text-center shadow-dash-card">
        <p className="text-sm text-dash-ink">We couldn&apos;t load this graph right now.</p>
        <Link href="/dashboard/my-dashboard" className={backLink}>Back to My Dashboard</Link>
      </div>
    );
  }

  return (
    <div className="@container mx-auto flex max-w-280 flex-col gap-5.5">
      <div className="grid items-start gap-5.5 @3xl:grid-cols-[minmax(0,19fr)_minmax(0,6fr)]">
        {product.data ? (
          <>
            {product.data.graph.series.length > 0
              ? <ProductGraphCard graph={product.data.graph} info={product.data.info} extraSeries={extraSeries} savedView onOpenFilters={() => setFiltersOpen(true)} onOpenInfo={() => setInfoOpen(true)} onOpenAlert={() => setAlertOpen(true)} onOpenSave={() => setSaveOpen(true)} onOpenAdd={() => setAddOpen(true)} onOpenNote={() => setNoteOpen(true)} note={note} pointNotes={pointNotes} onPointClick={(series, x, y) => setPointTarget({ series, x, y })} onPointNoteClick={(id) => setPointNotes((current) => current.filter((n) => n.id !== id))} onUpdate={handleUpdate} updating={updating} />
              : <GraphUnavailableCard graph={product.data.graph} onOpenFilters={() => setFiltersOpen(true)} />}
            <PriceSummaryPanel graph={product.data.graph} />
          </>
        ) : (
          <>
            <div aria-busy="true" aria-label="Loading graph" className={`h-160 ${skeleton}`} />
            <div aria-busy="true" className={`h-96 ${skeleton}`} />
          </>
        )}
      </div>

      {product.data ? <InsightsTabs tabs={savedGraphTabs(product.data.insights.tabs)} /> : <div aria-busy="true" className={`h-64 ${skeleton}`} />}

      {saveOpen && product.data && <SaveGraphDialog graph={product.data.graph} info={product.data.info} extraSeries={extraSeries} note={note} pointNotes={pointNotes} onClose={() => setSaveOpen(false)} />}
      {pointTarget && product.data && (
        <ChartNoteDialog
          graph={product.data.graph}
          note=""
          hint={`Note on ${new Date(pointTarget.x).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })}`}
          onClose={() => setPointTarget(null)}
          onSet={(text) => {
            if (text) {
              const y = Math.round(pointTarget.y);
              const id = `CustomNoteForMarker_${pointTarget.x}_${y}`;
              setPointNotes((current) => [...current.filter((n) => n.id !== id), { id, series: pointTarget.series, text, x: pointTarget.x, y }]);
            }
            setPointTarget(null);
          }}
        />
      )}
      {noteOpen && product.data && (
        <ChartNoteDialog
          graph={product.data.graph}
          note={note}
          onClose={() => setNoteOpen(false)}
          onSet={(text) => {
            setNote(text);
            setNoteOpen(false);
          }}
        />
      )}
      {addOpen && product.data && (
        <AddSeriesDialog
          unitId={product.data.graph.filters.unitId}
          currency={product.data.graph.filters.currency}
          onClose={() => setAddOpen(false)}
          onAdd={handleAddSeries}
        />
      )}
      {alertOpen && product.data && <PriceAlertDialog info={product.data.info} onClose={() => setAlertOpen(false)} />}
      {infoOpen && product.data && <ChartInfoDialog info={product.data.info} onClose={() => setInfoOpen(false)} />}
      {filtersOpen && product.data && (
        <ChartFilterDialog
          graph={product.data.graph}
          onApply={(next) => {
            setChosen({ key: filterKey, filters: next });
            setFiltersOpen(false);
            setExtraSeries([]);
          }}
          onClose={() => setFiltersOpen(false)}
        />
      )}
    </div>
  );
}

export function SavedGraphViewPage({ params }: { params: RouteParams }) {
  const id = Number(params.id);
  const savedGraphsAsync = useAsync(getSavedGraphs);

  if (savedGraphsAsync.error) {
    return (
      <div className="mx-auto max-w-280 rounded-xl bg-dash-surface p-8 text-center shadow-dash-card">
        <p className="text-sm text-dash-ink">We couldn&apos;t load this graph right now.</p>
        <Link href="/dashboard/my-dashboard" className={backLink}>Back to My Dashboard</Link>
      </div>
    );
  }

  if (!savedGraphsAsync.data) {
    return (
      <div className="@container mx-auto flex max-w-280 flex-col gap-5.5">
        <div className="grid items-start gap-5.5 @3xl:grid-cols-[minmax(0,19fr)_minmax(0,6fr)]">
          <div aria-busy="true" aria-label="Loading graph" className={`h-160 ${skeleton}`} />
          <div aria-busy="true" className={`h-96 ${skeleton}`} />
        </div>
      </div>
    );
  }

  const savedGraph = savedGraphsAsync.data.find((g) => Number(g.graphDashboardId) === id);

  if (!savedGraph?.slug) {
    return (
      <div className="mx-auto max-w-280 rounded-xl bg-dash-surface p-8 text-center shadow-dash-card">
        <p className="text-sm text-dash-ink">Graph not found.</p>
        <Link href="/dashboard/my-dashboard" className={backLink}>Back to My Dashboard</Link>
      </div>
    );
  }

  return <SavedGraphView savedGraph={savedGraph as SavedGraph & { slug: string }} />;
}
