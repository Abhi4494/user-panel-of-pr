import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';
import { ChartActions } from '@/features/product-graph/components/ChartActions';
import { ChartHeader, type ChartDownloadKind } from '@/features/product-graph/components/ChartHeader';
import { RangeButtons } from '@/features/product-graph/components/RangeButtons';
import { extentOf, toChartRows } from '@/features/product-graph/lib/chartRows';
import { downloadCsv } from '@/features/product-graph/lib/exportCsv';
import { exportGraph } from '@/features/product-graph/api/exportGraph';
import { downloadChartPng, downloadChartSvg } from '@/features/product-graph/lib/exportChart';
import { showToast } from '@/components/ui/Toaster';
import { zoomWindow, windowForRange, type RangeId, type TimeWindow } from '@/features/product-graph/lib/priceWindow';
import type { ExtraSeriesEntry } from '@/features/product-graph/components/PriceChart';
import type { PointNote, ProductGraph, ProductInfo } from '@/features/product-graph/types';

const PriceChartPanel = lazy(() => import('@/features/product-graph/components/PriceChartPanel'));

export function ProductGraphCard({
  graph,
  info,
  extraSeries = [],
  savedView = false,
  onOpenFilters,
  onOpenInfo,
  onOpenAlert,
  onOpenSave,
  onOpenAdd,
  onOpenNote,
  note = '',
  pointNotes,
  onPointClick,
  onPointNoteClick,
  onUpdate,
  updating,
}: {
  graph: ProductGraph;
  info: ProductInfo;
  extraSeries?: ExtraSeriesEntry[];
  /** Saved-graph view: like the .NET page, the chart opens on the full range of ALL series, each on its own y-scale. */
  savedView?: boolean;
  onOpenFilters: () => void;
  onOpenInfo: () => void;
  onOpenAlert: () => void;
  onOpenSave: () => void;
  onOpenAdd: () => void;
  /** Opens the "Add Note" dialog; `note` is the text drawn on the chart. */
  onOpenNote?: () => void;
  note?: string;
  /** Notes pinned to points (the .NET marker notes): click a line's hover marker to add one, click a note to remove it. */
  pointNotes?: PointNote[];
  onPointClick?: (series: number, x: number, y: number) => void;
  onPointNoteClick?: (id: string) => void;
  /** Saved-graph view: the Update button (saves the graph as shown). */
  onUpdate?: () => void;
  updating?: boolean;
}) {
  // Same rules as the .NET graph (GraphNewSeries) once more than one series is shown: every series over the full date
  // range, each on its own y-scale, and no forecast points (they only show when the graph has a single series).
  const hasExtras = extraSeries.length > 0;
  const multi = savedView || hasExtras;
  const rows = useMemo(() => {
    const actual = hasExtras ? graph.series.filter((p) => !p.forecast) : graph.series;
    return toChartRows(actual.length ? actual : graph.series);
  }, [graph.series, hasExtras]);
  const shownExtras = useMemo(
    () => (hasExtras ? extraSeries.map((s) => ({ ...s, points: s.points.filter((p) => !p.forecast) })) : extraSeries),
    [extraSeries, hasExtras],
  );
  const extent = useMemo(() => {
    const own = extentOf(rows);
    if (!multi) return own;
    let { min, max } = own;
    for (const s of shownExtras) {
      for (const p of s.points) {
        const t = Date.parse(p.date);
        if (Number.isFinite(t)) {
          if (t < min) min = t;
          if (t > max) max = t;
        }
      }
    }
    return { min, max };
  }, [rows, multi, shownExtras]);
  const initialRange: RangeId = savedView ? 'All' : 'home';
  const [window, setWindow] = useState<TimeWindow>(() => windowForRange(initialRange, extent));
  const [active, setActive] = useState<RangeId | null>(initialRange);
  // Extra series arrive after the chart first renders: re-fit the window to the full range while "All" is still selected.
  useEffect(() => {
    if (active === 'All') setWindow(windowForRange('All', extent));
  }, [extent, active]);
  // A series was added with the + button: show the full range of all series (as .NET does).
  useEffect(() => {
    if (extraSeries.length > 0) setActive('All');
  }, [extraSeries.length]);
  const [downloading, setDownloading] = useState(false);
  // Legend toggles (0 = main series, n = extra series n) and the chart element for the ☰ menu downloads.
  const [hidden, setHidden] = useState<number[]>([]);
  const chartRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    setHidden((current) => current.filter((i) => i <= shownExtras.length));
  }, [shownExtras.length]);
  const toggleSeries = (index: number) =>
    setHidden((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));

  async function downloadChart(kind: ChartDownloadKind) {
    const fileBase = `${graph.slug || 'graph'}-price-trend`;
    if (kind === 'csv') {
      // One row per date, one column per series (like the ApexCharts CSV export).
      const all = [
        { label: graph.seriesLabel, points: hasExtras ? graph.series.filter((p) => !p.forecast) : graph.series },
        ...shownExtras.map((s) => ({ label: s.label, points: s.points })),
      ];
      const dates = [...new Set(all.flatMap((s) => s.points.map((p) => p.date)))].sort();
      const byDate = all.map((s) => new Map(s.points.map((p) => [p.date, p.value])));
      downloadCsv(`${fileBase}.csv`, [['Date', ...all.map((s) => s.label)], ...dates.map((d) => [d, ...byDate.map((m) => m.get(d) ?? '')])]);
      return;
    }
    const container = chartRef.current;
    const ok = container ? (kind === 'svg' ? downloadChartSvg(container, `${fileBase}.svg`) : await downloadChartPng(container, `${fileBase}.png`)) : false;
    if (!ok) showToast('error', 'Could not download the chart. Please try again.');
  }

  const selectRange = (range: RangeId) => {
    setActive(range);
    setWindow(windowForRange(range, extent));
  };
  const customWindow = (next: TimeWindow | ((current: TimeWindow) => TimeWindow)) => {
    setActive(null);
    setWindow(next);
  };

  async function download() {
    if (downloading) return;
    setDownloading(true);
    try {
      const series = await exportGraph(graph.filters.currency, [
        { productId: info.productId, locationId: info.locationId },
      ]);
      if (series.length === 0) return;
      const s = series[0];
      const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      downloadCsv(`${graph.slug}-price-trend.csv`, [
        ['Date', s.label],
        ...s.rows.map((r) => [`${MONTHS[r.month - 1]}-${r.year}`, r.price]),
      ]);
    } catch {
      const visible = graph.series.filter((point) => Date.parse(point.date) >= window.from && Date.parse(point.date) <= window.to);
      downloadCsv(`${graph.slug}-price-trend.csv`, [
        ['Date', `Price (${graph.latest.unit})`, 'Type'],
        ...visible.map((point) => [point.date, point.value, point.forecast ? 'Forecast' : 'Actual']),
      ]);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section aria-label={`${graph.name} price graph`} className="min-w-0 rounded-xl bg-dash-chart-card p-6 shadow-dash-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <RangeButtons active={active} onSelect={selectRange} />
        <ChartActions onDownload={download} onFilter={onOpenFilters} onInfo={onOpenInfo} onAlert={onOpenAlert} onSave={onOpenSave} onAdd={onOpenAdd} onNote={onOpenNote} onUpdate={onUpdate} updating={updating} />
      </div>

      <div className="mt-6">
        <ChartHeader
          title={graph.name}
          subtitle={graph.subtitle}
          onZoomIn={() => customWindow((current) => zoomWindow(current, extent, 0.5))}
          onZoomOut={() => customWindow((current) => zoomWindow(current, extent, 2))}
          onDownload={downloadChart}
        />
      </div>

      <div className="mt-5">
        <ErrorBoundary
          fallback={
            <div role="alert" className="flex h-104 flex-col items-center justify-center gap-3 rounded-lg bg-dash-hover text-center text-sm text-dash-ink">
              <p>The chart could not be loaded.</p>
              <button type="button" onClick={() => globalThis.location.reload()} className="font-semibold text-dash-outline hover:underline focus-visible:outline-2 focus-visible:outline-dash-accent">
                Reload page
              </button>
            </div>
          }
        >
          <Suspense fallback={<div aria-busy="true" className="h-104 animate-pulse rounded-lg bg-dash-hover motion-reduce:animate-none" />}>
            <PriceChartPanel independentScale={multi} rows={rows} extent={extent} window={window} unit={graph.latest.unit} seriesLabel={graph.seriesLabel} extraSeries={shownExtras} onWindowChange={customWindow} hiddenSeries={hidden} onToggleSeries={toggleSeries} chartRef={chartRef} note={note} pointNotes={pointNotes} onPointClick={onPointClick} onPointNoteClick={onPointNoteClick} />
          </Suspense>
        </ErrorBoundary>
      </div>
    </section>
  );
}
