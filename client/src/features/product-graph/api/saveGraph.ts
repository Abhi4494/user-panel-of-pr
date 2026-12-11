import { postApi } from '@/lib/apiData';
import type { ExtraSeriesEntry } from '@/features/product-graph/components/PriceChart';
import type { PointNote, ProductGraph, ProductInfo } from '@/features/product-graph/types';

const toId = (value: string | number) =>
  typeof value === 'number' ? value : (value !== '' && Number.isFinite(Number(value)) ? Number(value) : value);

/** Point notes as the .NET graph stores them (GraphPointAnnotations; the y is a whole number there). */
const pointAnnotations = (notes: PointNote[]) =>
  notes.map((n) => ({ Id: n.id, Series: n.series, Text: n.text, XPoint: n.x, YPoint: Math.round(n.y) }));

/** Every series on the chart as the API stores it: the main product first (IsDefault), then the added ones. */
function productLocations(info: ProductInfo, extraSeries: ExtraSeriesEntry[]) {
  return [
    { ProductId: toId(info.productId), LocationId: toId(info.locationId), IsDefault: true },
    ...extraSeries
      .filter((s) => s.productId != null && s.locationId != null)
      .map((s) => ({ ProductId: toId(s.productId!), LocationId: toId(s.locationId!), IsDefault: false })),
  ];
}

/**
 * Update button on a saved graph (the .NET `UpdateSaveGraph`): saves what is on screen (unit, currency and every series,
 * including ones added with +) over the saved graph. Notes already saved on the graph are kept by the API.
 * `POST /api/v1/user-panel/update-graph`. Throws an `Error` whose message is safe to show.
 */
export const updateGraph = (
  graphDashboardId: number,
  graph: ProductGraph,
  info: ProductInfo,
  extraSeries: ExtraSeriesEntry[] = [],
  note = '',
  pointNotes: PointNote[] = [],
) =>
  postApi(
    '/api/v1/user-panel/update-graph',
    {
      graphDashboardId,
      graphOptions: {
        UnitId: toId(graph.filters.unitId),
        Curriencies: graph.filters.currency, // (sic) the API's spelling
        GraphProductLocation: productLocations(info, extraSeries),
        YAxisAnnotation: { text: note },
        GraphPointAnnotations: pointAnnotations(pointNotes),
      },
    },
    'We could not update this graph right now. Please try again.',
  );

/**
 * Adds the graph being viewed (this product, place, currency and unit) to the user's dashboard under a title and summary.
 * `POST /api/v1/user-panel/save-graph`. Throws an `Error` whose message is safe to show.
 */
export const saveGraph = (
  title: string,
  description: string,
  graph: ProductGraph,
  info: ProductInfo,
  extraSeries: ExtraSeriesEntry[] = [],
  note = '',
  pointNotes: PointNote[] = [],
) =>
  postApi(
    '/api/v1/user-panel/save-graph',
    {
      title,
      description,
      graphOptions: {
        UnitId: toId(graph.filters.unitId),
        Curriencies: graph.filters.currency, // (sic) the API's spelling
        GraphProductLocation: productLocations(info, extraSeries),
        YAxisAnnotation: { text: note },
        GraphPointAnnotations: pointAnnotations(pointNotes),
      },
    },
    'We could not add this graph to your dashboard right now. Please try again.',
  );
