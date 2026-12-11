import { AlignJustify, Eye, Trash2 } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Link } from '@/components/ui/Link';
import { showToast } from '@/components/ui/Toaster';
import { deleteSavedGraph } from '@/features/product-graph/api/deleteSavedGraph';
import { getExtraSeriesData } from '@/features/product-graph/api/getExtraSeriesData';
import { getSavedGraphs, type SavedGraph, type SavedGraphSeries } from '@/features/product-graph/api/getSavedGraphs';
import { extraColor, PriceChart, type ExtraSeriesEntry } from '@/features/product-graph/components/PriceChart';
import { extentOf, toChartRows } from '@/features/product-graph/lib/chartRows';
import { downloadChartPng, downloadChartSvg } from '@/features/product-graph/lib/exportChart';
import { downloadCsv } from '@/features/product-graph/lib/exportCsv';
import { windowForRange, zoomWindow } from '@/features/product-graph/lib/priceWindow';
import type { PointNote, PricePoint } from '@/features/product-graph/types';
import { useAsync } from '@/hooks/useAsync';

const focus = 'focus-visible:outline-2 focus-visible:outline-dash-accent';

/** Unit name for display; the "blank" placeholder unit is hidden (same as the .NET dashboard). */
const cleanUnit = (name: string | null | undefined) => (name && name.trim().toLowerCase() !== 'blank' ? name : '');

/** "USD/MT", "MT" or "" depending on what is available. */
const currencyUnit = (currency: string | null | undefined, unit: string) =>
  [currency?.toUpperCase(), unit].filter(Boolean).join('/');

/** Same text as the .NET legend / tooltip: Product(Country, LocationData, CUR/Unit). */
const legendName = (s: SavedGraphSeries, unitLabel: string) =>
  `${s.productName ?? s.slug ?? ''}(${[s.locationName, s.locationData, unitLabel].filter(Boolean).join(', ')})`;

/** One series as loaded for a card, used by the CSV download. */
interface LoadedSeries {
  label: string;
  points: PricePoint[];
}

const MAX_ZOOM = 6; // each + halves the visible span

/** Fetches all series in parallel and renders a compact multi-series chart preview. */
function SavedGraphMiniChart({
  graphId,
  series,
  unitId,
  currency,
  unit,
  unitLabel,
  zoom,
  hidden,
  chartRef,
  onLoaded,
  note,
  pointNotes,
}: {
  graphId: number;
  series: SavedGraphSeries[];
  unitId: string;
  currency: string;
  unit: string;
  unitLabel: string;
  /** 0 = full range; every step zooms in 2x around the centre (the .NET + / − buttons). */
  zoom: number;
  /** Series switched off from the legend (0 = main series). */
  hidden: number[];
  chartRef: RefObject<HTMLDivElement>;
  /** Saved "Add Note" text, drawn on the chart like the .NET dashboard card. */
  note?: string;
  pointNotes?: PointNote[];
  onLoaded: (series: LoadedSeries[]) => void;
}) {
  const seriesKey = series.map((s) => `${s.slug}/${s.locationShortName}`).join(',');
  // Bumped by the Retry button: gives `load` a new identity so useAsync fetches again.
  const [attempt, setAttempt] = useState(0);

  const load = useCallback(async () => {
    const valid = series.filter((s) => s.slug && s.locationShortName);
    const results = await Promise.allSettled(valid.map((s) => getExtraSeriesData(s.slug!, s.locationShortName!, unitId, currency, true, graphId)));
    // The first series draws the main line: if it fails, show why. Failed extra series are simply left out.
    if (results[0].status === 'rejected') throw results[0].reason;
    const all = results.map((r) => (r.status === 'fulfilled' ? r.value : []));
    // Same rule as the .NET dashboard: forecast points only show when the graph has a single series.
    return valid.length > 1 ? all.map((pts) => pts.filter((p) => !p.forecast)) : all;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [graphId, seriesKey, unitId, currency, attempt]);

  const dataAsync = useAsync(load, { pageLoader: false });

  const primaryPoints = dataAsync.data?.[0] ?? [];
  const rows = useMemo(() => toChartRows(primaryPoints), [primaryPoints]);
  // Same as the .NET dashboard (ApexCharts): the x-axis spans EVERY series, from the earliest to the latest date, so a series
  // whose data ends earlier (or starts later) than the first one is still drawn instead of falling outside a 1-year window.
  const extent = useMemo(() => {
    if (!rows.length) return null;
    let { min, max } = extentOf(rows);
    for (const pts of dataAsync.data?.slice(1) ?? []) {
      for (const p of pts) {
        const t = Date.parse(p.date);
        if (Number.isFinite(t)) {
          if (t < min) min = t;
          if (t > max) max = t;
        }
      }
    }
    return { min, max };
  }, [rows, dataAsync.data]);
  const window = useMemo(() => {
    if (!extent) return null;
    let w = windowForRange('All', extent);
    for (let i = 0; i < zoom; i++) w = zoomWindow(w, extent, 0.5);
    return w;
  }, [extent, zoom]);

  const validSeries = series.filter((s) => s.slug && s.locationShortName);
  const extraSeries = useMemo((): ExtraSeriesEntry[] => {
    if (!dataAsync.data) return [];
    return validSeries.slice(1).map((s, i) => ({
      label: legendName(s, unitLabel),
      points: dataAsync.data![i + 1] ?? [],
    }));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataAsync.data]);

  // Hand the loaded series to the card for the CSV download.
  useEffect(() => {
    if (!dataAsync.data) return;
    onLoaded(validSeries.map((s, i) => ({ label: legendName(s, unitLabel), points: dataAsync.data![i] ?? [] })));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dataAsync.data]);

  if (dataAsync.error) {
    // A server/proxy failure (e.g. "Request failed (500)" when the API was slow) can be retried; a 403 message is shown as is.
    const serverError = /\((5\d\d)\)/.test(dataAsync.error.message);
    return (
      <div className="flex h-52 flex-col items-center justify-center gap-3 px-4 text-center text-xs text-dash-subtle">
        <p>{serverError ? 'This graph could not be loaded right now.' : dataAsync.error.message}</p>
        <button
          type="button"
          onClick={() => setAttempt((n) => n + 1)}
          className={`rounded-md border border-dash-control-border px-3 py-1.5 text-xs font-semibold text-dash-ink hover:bg-dash-hover ${focus}`}
        >
          Retry
        </button>
      </div>
    );
  }
  if (!dataAsync.data) {
    return <div className="h-52 animate-pulse rounded bg-dash-hover motion-reduce:animate-none" />;
  }
  if (!rows.length || !window) {
    return (
      <div className="flex h-52 items-center justify-center text-xs text-dash-subtle">
        No chart data
      </div>
    );
  }

  return (
    <div ref={chartRef} className="h-72">
      <PriceChart
        rows={rows}
        window={window}
        unit={unit}
        seriesLabel={validSeries[0] ? legendName(validSeries[0], unitLabel) : ''}
        extraSeries={extraSeries}
        independentScale
        hiddenSeries={hidden}
        note={note}
        pointNotes={pointNotes}
      />
    </div>
  );
}

/** The ☰ menu of the .NET chart: Download SVG / PNG / CSV. Closes on an outside click or Escape. */
function ChartMenu({ disabled, onPick }: { disabled: boolean; onPick: (kind: 'svg' | 'png' | 'csv') => void }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const close = (event: MouseEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const item = `block w-full px-4 py-2 text-right text-sm text-dash-ink hover:bg-dash-hover ${focus}`;
  return (
    <div ref={box} className="relative">
      <button
        type="button"
        aria-label="Chart menu"
        aria-haspopup="menu"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
        className={`${iconButton} ${focus}`}
      >
        <AlignJustify size={12} aria-hidden />
      </button>
      {open && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-1 w-40 rounded-md border border-dash-hairline bg-dash-surface py-1 shadow-dash-card">
          {(['svg', 'png', 'csv'] as const).map((kind) => (
            <button
              key={kind}
              type="button"
              role="menuitem"
              className={item}
              onClick={() => {
                setOpen(false);
                onPick(kind);
              }}
            >
              Download {kind.toUpperCase()}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const iconButton =
  'inline-flex size-6 cursor-pointer items-center justify-center rounded border border-dash-control-border text-sm leading-none text-dash-subtle hover:bg-dash-hover hover:text-dash-ink disabled:cursor-not-allowed disabled:opacity-50';

function GraphCard({
  graph,
  onDeleted,
}: {
  graph: SavedGraph;
  onDeleted: (id: number) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [zoom, setZoom] = useState(0);
  const [hidden, setHidden] = useState<number[]>([]);
  const [loaded, setLoaded] = useState<LoadedSeries[]>([]);
  const chartRef = useRef<HTMLDivElement>(null);

  const href = `/dashboard/savedgraph/${graph.graphDashboardId}`;

  // Subtitle inside the chart panel: Unit | Location (product name is already the bold heading)
  const unitName = cleanUnit(graph.unitName);
  const unitLabel = currencyUnit(graph.currency, unitName);
  const subtitle = [unitLabel, graph.locationName].filter(Boolean).join(' | ');
  const validSeries = (graph.series ?? []).filter((s) => s.slug && s.locationShortName);
  const canPreview = validSeries.length > 0 && !!(graph.unitId && graph.currency);
  const fileBase = (graph.productName || graph.title || 'graph').replace(/[^\w-]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase() || 'graph';

  const toggle = (index: number) =>
    setHidden((current) => (current.includes(index) ? current.filter((i) => i !== index) : [...current, index]));

  async function download(kind: 'svg' | 'png' | 'csv') {
    if (kind === 'csv') {
      // One row per date, one column per series (like the ApexCharts CSV export).
      const dates = [...new Set(loaded.flatMap((s) => s.points.map((p) => p.date)))].sort();
      const byDate = loaded.map((s) => new Map(s.points.map((p) => [p.date, p.value])));
      downloadCsv(`${fileBase}.csv`, [['Date', ...loaded.map((s) => s.label)], ...dates.map((d) => [d, ...byDate.map((m) => m.get(d) ?? '')])]);
      return;
    }
    const container = chartRef.current;
    const ok = container ? (kind === 'svg' ? downloadChartSvg(container, `${fileBase}.svg`) : await downloadChartPng(container, `${fileBase}.png`)) : false;
    if (!ok) showToast('error', 'Could not download the chart. Please try again.');
  }

  async function handleDelete() {
    setBusy(true);
    setError('');
    try {
      await deleteSavedGraph(graph.graphDashboardId);
      onDeleted(graph.graphDashboardId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete this graph.');
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <article className="flex flex-col overflow-visible rounded-xl bg-dash-surface shadow-dash-card">

      {/* ── Outer card header: graph title + action buttons ── */}
      <div className="flex items-center justify-between gap-3 px-5 py-4">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-dash-outline">{graph.title}</h2>
          {graph.description && (
            <p className="mt-0.5 truncate text-xs text-dash-subtle">{graph.description}</p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {href && (
            <Link
              href={href}
              className={`inline-flex items-center gap-1.5 rounded-md bg-[#1a3a5c] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 ${focus}`}
            >
              <Eye size={12} aria-hidden />
              View
            </Link>
          )}

          {confirming ? (
            <span className="flex items-center gap-1.5 text-xs">
              <span className="text-dash-subtle">Delete?</span>
              <button
                type="button"
                disabled={busy}
                onClick={handleDelete}
                className={`rounded bg-red-600 px-2 py-1 font-semibold text-white hover:bg-red-700 disabled:opacity-60 ${focus}`}
              >
                {busy ? '…' : 'Yes'}
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => setConfirming(false)}
                className={`font-semibold text-dash-outline hover:underline ${focus}`}
              >
                No
              </button>
            </span>
          ) : (
            <button
              type="button"
              aria-label={`Delete ${graph.title}`}
              onClick={() => setConfirming(true)}
              className={`inline-flex items-center gap-1 rounded-md bg-red-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 ${focus}`}
            >
              <Trash2 size={12} aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* ── Inner chart panel (matches the .NET product chart panel) ── */}
      <div className="border-t border-dash-hairline">

        {/* Inner product header: product name + zoom in / zoom out / download menu (same as the .NET chart toolbar) */}
        <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-2">
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-dash-ink">
              {graph.productName ?? '—'}
            </p>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-dash-subtle">{subtitle}</p>
            )}
          </div>

          {canPreview && (
            <div className="flex shrink-0 items-center gap-1">
              <button type="button" aria-label="Zoom in" title="Zoom in" disabled={zoom >= MAX_ZOOM} onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 1))} className={`${iconButton} ${focus}`}>
                +
              </button>
              <button type="button" aria-label="Zoom out" title="Zoom out" disabled={zoom === 0} onClick={() => setZoom((z) => Math.max(0, z - 1))} className={`${iconButton} ${focus}`}>
                −
              </button>
              <ChartMenu disabled={!loaded.length} onPick={download} />
            </div>
          )}
        </div>

        {/* Chart */}
        <div className="px-2 pb-2">
          {canPreview ? (
            <SavedGraphMiniChart
              graphId={graph.graphDashboardId}
              series={validSeries}
              unitId={graph.unitId!}
              currency={graph.currency!}
              unit={unitName || graph.unitId || ''}
              unitLabel={unitLabel}
              zoom={zoom}
              hidden={hidden}
              chartRef={chartRef}
              onLoaded={setLoaded}
              note={graph.note}
              pointNotes={graph.pointNotes}
            />
          ) : (
            <div className="flex h-52 items-center justify-center text-sm text-dash-subtle">
              Graph unavailable
            </div>
          )}
        </div>
      </div>

      {/* ── Legend: click a name to show / hide its line (as in .NET) ── */}
      {canPreview && validSeries.length > 0 && (
        <div className="flex flex-col items-start gap-1.5 border-t border-dash-hairline px-5 py-3">
          {validSeries.map((s, i) => {
            const off = hidden.includes(i);
            return (
              <button
                key={i}
                type="button"
                aria-pressed={!off}
                title={off ? 'Show this series' : 'Hide this series'}
                onClick={() => toggle(i)}
                className={`flex max-w-full cursor-pointer items-center gap-2 rounded text-left text-sm text-dash-ink transition-opacity hover:underline ${off ? 'opacity-40' : ''} ${focus}`}
              >
                <span
                  aria-hidden
                  className="size-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: i === 0 ? 'var(--dash-chart-line)' : extraColor(i - 1) }}
                />
                {/* Same format as the .NET legend: Product(Country, LocationData, CUR/Unit) */}
                <span className="truncate">{legendName(s, unitLabel)}</span>
              </button>
            );
          })}
        </div>
      )}

      {error && <p role="alert" className="px-5 pb-3 text-xs text-alert">{error}</p>}
    </article>
  );
}

/** `/dashboard/my-dashboard` — lists all saved graphs with preview charts, view + delete. */
export function SavedGraphsPage() {
  const graphs = useAsync(getSavedGraphs);
  const [deleted, setDeleted] = useState<number[]>([]);
  const visible = (graphs.data ?? []).filter((g) => !deleted.includes(g.graphDashboardId));

  return (
    <section aria-label="My saved graphs" className="mx-auto max-w-280">
      {graphs.error ? (
        <div className="rounded-xl bg-dash-surface p-8 text-center shadow-dash-card">
          <p className="text-sm text-dash-ink">We couldn&apos;t load your saved graphs right now.</p>
        </div>
      ) : !graphs.data ? (
        <div
          aria-busy="true"
          aria-label="Loading saved graphs"
          className="@container grid gap-5 @sm:grid-cols-2"
        >
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-96 animate-pulse rounded-xl bg-dash-surface shadow-dash-card motion-reduce:animate-none" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-xl bg-dash-surface p-10 text-center shadow-dash-card">
          <p className="text-sm text-dash-ink">Your graph library is empty.</p>
          <p className="mt-2 text-sm text-dash-subtle">
            Open a product graph and click the folder icon to save it to your library.
          </p>
          <Link
            href="/dashboard/pricetrend"
            className={`mt-4 inline-block text-sm font-semibold text-dash-outline hover:underline ${focus}`}
          >
            Go to Price Trends
          </Link>
        </div>
      ) : (
        <div className="@container">
          <div className="grid gap-5 @sm:grid-cols-2">
            {visible.map((graph) => (
              <GraphCard
                key={graph.graphDashboardId}
                graph={graph}
                onDeleted={(id) => setDeleted((prev) => [...prev, id])}
              />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
