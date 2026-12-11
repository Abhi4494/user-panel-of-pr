import type { RefObject } from 'react';
import { PriceChart, extraColor, type ExtraSeriesEntry } from '@/features/product-graph/components/PriceChart';
import { PriceNavigator } from '@/features/product-graph/components/PriceNavigator';
import type { ChartRow } from '@/features/product-graph/lib/chartRows';
import type { Extent, TimeWindow } from '@/features/product-graph/lib/priceWindow';
import type { PointNote } from '@/features/product-graph/types';

interface PriceChartPanelProps {
  rows: ChartRow[];
  extent: Extent;
  window: TimeWindow;
  unit: string;
  seriesLabel: string;
  extraSeries?: ExtraSeriesEntry[];
  onWindowChange: (next: TimeWindow) => void;
  independentScale?: boolean;
  /** Series hidden from the legend: 0 = main series, n = extraSeries[n - 1]. */
  hiddenSeries?: number[];
  onToggleSeries?: (index: number) => void;
  /** Wraps the chart, for the SVG / PNG download. */
  chartRef?: RefObject<HTMLDivElement>;
  /** "Add Note" text shown on the chart. */
  note?: string;
  pointNotes?: PointNote[];
  onPointClick?: (series: number, x: number, y: number) => void;
  onPointNoteClick?: (id: string) => void;
}

export default function PriceChartPanel({ rows, extent, window, unit, seriesLabel, extraSeries = [], onWindowChange, independentScale = false, hiddenSeries = [], onToggleSeries, chartRef, note, pointNotes, onPointClick, onPointNoteClick }: PriceChartPanelProps) {
  // Like the .NET (ApexCharts) legend: click a name to hide its line, click again to show it.
  const legendItem = (index: number, label: string, color: string) => {
    const hidden = hiddenSeries.includes(index);
    return (
      <button
        key={index}
        type="button"
        onClick={() => onToggleSeries?.(index)}
        disabled={!onToggleSeries}
        aria-pressed={!hidden}
        title={hidden ? 'Show this series' : 'Hide this series'}
        className={`flex cursor-pointer items-center gap-1.5 text-left text-caption hover:underline disabled:cursor-default disabled:no-underline focus-visible:outline-2 focus-visible:outline-dash-accent ${hidden ? 'opacity-40' : ''}`}
        style={{ color }}
      >
        <span aria-hidden className="size-3.5 flex-shrink-0 rounded-full" style={{ backgroundColor: color }} />
        {label}
      </button>
    );
  };
  return (
    <>
      <div ref={chartRef}>
        <PriceChart rows={rows} window={window} unit={unit} seriesLabel={seriesLabel} extraSeries={extraSeries} independentScale={independentScale} hiddenSeries={hiddenSeries} note={note} pointNotes={pointNotes} onPointClick={onPointClick} onPointNoteClick={onPointNoteClick} />
      </div>
      {/* Legend */}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1">
        {legendItem(0, seriesLabel, 'var(--dash-chart-line)')}
        {extraSeries.map((series, idx) => legendItem(idx + 1, series.label, extraColor(idx)))}
      </div>
      <div className="mt-6">
        <PriceNavigator rows={rows} extent={extent} window={window} onChange={onWindowChange} />
      </div>
    </>
  );
}
