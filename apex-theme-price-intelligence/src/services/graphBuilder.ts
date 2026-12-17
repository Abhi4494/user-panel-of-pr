import { PRODUCTS } from "@/data/products";
import { USE_MOCK, apiMessage, http, mock } from "@/lib/http";

/**
 * "Compare material" (Add Series) and "Add to Dashboard" (Save graph) of the product page, with the old panel's logic:
 *  - `GET /subscribed-products-for-graph?unitId=`   the products the user may add (same unit family as the chart);
 *  - `GET /product-locations-for-graph?slug=`        the places one of them is priced in (`subscribedOnly=1`: the user's own);
 *  - `POST /save-graph`                              stores the graph under a title and a summary.
 */

export interface GraphProduct {
  id: number;
  name: string;
  slug: string;
}

export interface GraphLocation {
  id: number;
  /** Location code (`CountryShortName`). */
  value: string;
  label: string;
}

/** One product at one location drawn on the chart next to the main one. */
export interface ExtraSeries {
  key: string;
  slug: string;
  productId: number | null;
  locationId: number | null;
  locationShortName: string;
  name: string;
}

export async function listGraphProducts(unitId: string): Promise<GraphProduct[]> {
  if (USE_MOCK) return mock(PRODUCTS.filter((p) => !p.locked).map((p, i) => ({ id: i + 1, name: p.name, slug: p.slug })), 150);
  const { data } = await http.get("/v1/user-panel/subscribed-products-for-graph", { params: unitId ? { unitId } : {} });
  const rows: Record<string, unknown>[] = Array.isArray(data?.data?.products) ? data.data.products : [];
  return rows.map((r) => ({ id: Number(r.id), name: String(r.name ?? ""), slug: String(r.slug ?? "") })).filter((p) => p.slug && p.name);
}

export async function listGraphLocations(slug: string): Promise<GraphLocation[]> {
  if (USE_MOCK) return mock([{ id: 1, value: "India", label: "India" }, { id: 2, value: "China", label: "China" }], 100);
  const { data } = await http.get("/v1/user-panel/product-locations-for-graph", { params: { slug, subscribedOnly: 1 } });
  const rows: Record<string, unknown>[] = Array.isArray(data?.data?.locations) ? data.data.locations : [];
  return rows.map((r) => ({ id: Number(r.id), value: String(r.value ?? ""), label: String(r.label ?? "") })).filter((l) => l.value);
}

export interface SaveGraphInput {
  title: string;
  description: string;
  unitId: string;
  currency: string;
  /** Every series: the main product first. */
  series: { productId: number | null; locationId: number | null; isDefault: boolean }[];
}

/** Adds the graph to the user's dashboard. Throws with a message that is safe to show. */
export async function saveGraph(input: SaveGraphInput): Promise<void> {
  if (USE_MOCK) return mock(undefined, 400);
  const toId = (v: number | null) => (v && v > 0 ? v : null);
  try {
    await http.post("/v1/user-panel/save-graph", {
      title: input.title,
      description: input.description,
      graphOptions: {
        UnitId: Number(input.unitId) || input.unitId,
        Curriencies: input.currency, // (sic) the API's spelling
        GraphProductLocation: input.series.map((s) => ({ ProductId: toId(s.productId), LocationId: toId(s.locationId), IsDefault: s.isDefault })),
        YAxisAnnotation: { text: "" },
        GraphPointAnnotations: [],
      },
    });
  } catch (error) {
    throw new Error(apiMessage(error, "We could not add this graph to your dashboard right now. Please try again."));
  }
}
