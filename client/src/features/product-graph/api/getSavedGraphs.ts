import { authFetch } from '@/features/auth/api/authFetch';
import type { PointNote } from '@/features/product-graph/types';

export interface SavedGraphSeries {
  /** Ids as saved in the graph (used to save the series list back with the Update button). */
  productId?: number | null;
  locationId?: number | null;
  slug: string | null;
  productName: string | null;
  locationShortName: string | null;
  locationName: string | null;
  /** Price-basis label such as "Spot" or "FOB"; part of the legend name, like the .NET dashboard. */
  locationData?: string | null;
  isDefault: boolean;
}

export interface SavedGraph {
  graphDashboardId: number;
  title: string;
  description: string | null;
  series: SavedGraphSeries[];
  slug: string | null;
  productName: string | null;
  locationShortName: string | null;
  locationName: string | null;
  unitName: string | null;
  unitId: string | null;
  currency: string | null;
  /** "Add Note" text saved with the graph (YAxisAnnotation), empty when none. */
  note?: string;
  /** Notes pinned to points (GraphPointAnnotations). */
  pointNotes?: PointNote[];
  createdDate: string | null;
}

export async function getSavedGraphs(): Promise<SavedGraph[]> {
  const response = await authFetch('/api/v1/user-panel/my-saved-graphs');
  const body = await response.json().catch(() => null);
  // A failed request must surface as an error, not as an empty library.
  if (!response.ok || !Array.isArray(body?.data)) throw new Error('Could not load saved graphs');
  return body.data as SavedGraph[];
}
