import { WORKSPACES } from "@/data/content";
import { USE_MOCK, http, mock } from "@/lib/http";
import { getSeriesPoints } from "@/services/priceTrend";
import type { SeriesPoint } from "@/data/series";

/** My Space: the graphs the user saved (`GET /my-saved-graphs`, `POST /delete-graph`), as the old panel's My Dashboard lists them. */

export interface SavedSeries {
  productId: number | null;
  locationId: number | null;
  slug: string;
  productName: string;
  locationShortName: string;
  locationName: string;
  isDefault: boolean;
}

export interface SavedGraph {
  id: number;
  title: string;
  description: string;
  /** Every series of the graph: the main product first, then the ones added to it. */
  series: SavedSeries[];
  /** Main product and location (the first series). */
  slug: string;
  locationShortName: string;
  unitId: string;
  unitName: string;
  currency: string;
  createdDate: string;
}

type Row = Record<string, unknown>;
const asRow = (v: unknown): Row => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Row) : {});
const asText = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

export async function listSavedGraphs(): Promise<SavedGraph[]> {
  if (USE_MOCK) {
    return mock(
      WORKSPACES.map((w, i): SavedGraph => ({
        id: i + 1,
        title: w.name,
        description: w.basis,
        series: w.products.map((p, k) => ({ productId: null, locationId: null, slug: p.toLowerCase(), productName: p, locationShortName: "", locationName: "", isDefault: k === 0 })),
        slug: w.products[0]!.toLowerCase(),
        locationShortName: "",
        unitId: "",
        unitName: "MT",
        currency: "usd",
        createdDate: `2026-0${5 - i}-01`,
      })),
      250,
    );
  }
  const { data } = await http.get("/v1/user-panel/my-saved-graphs");
  const rows: unknown[] = Array.isArray(data?.data) ? data.data : [];
  return rows.map((raw): SavedGraph => {
    const g = asRow(raw);
    const series = (Array.isArray(g.series) ? g.series : []).map((s): SavedSeries => {
      const r = asRow(s);
      return {
        productId: Number(r.productId) || null,
        locationId: Number(r.locationId) || null,
        slug: asText(r.slug),
        productName: asText(r.productName),
        locationShortName: asText(r.locationShortName),
        locationName: asText(r.locationName),
        isDefault: r.isDefault === true,
      };
    });
    return {
      id: Number(g.graphDashboardId),
      title: asText(g.title) || series.map((s) => s.productName).filter(Boolean).join(" vs ") || "Saved graph",
      description: asText(g.description),
      series: series.filter((s) => s.slug),
      slug: asText(g.slug) || series[0]?.slug || "",
      locationShortName: asText(g.locationShortName) || series[0]?.locationShortName || "",
      unitId: asText(g.unitId),
      unitName: asText(g.unitName),
      currency: asText(g.currency) || "usd",
      createdDate: asText(g.createdDate),
    };
  });
}

/** Removes a saved graph (`POST /delete-graph`). Throws with the API's message when it refuses. */
export async function deleteSavedGraph(id: number): Promise<void> {
  if (USE_MOCK) return mock(undefined, 300);
  await http.post("/v1/user-panel/delete-graph", { graphDashboardId: id });
}

/** Line colours of a graph's series, in series order (the card's chips and chart use the same). */
export const SERIES_COLORS = ["#7847DC", "#00A0C7", "#00855C", "#E60066", "#D77300", "#C026D3"];

export interface PreviewSeries {
  key: string;
  name: string;
  color: string;
  /** Actual prices of the last 12 months (no forecast). */
  points: SeriesPoint[];
}

const previews = new Map<number, Promise<PreviewSeries[]>>();

/** Every series of a saved graph with its last year of actual prices, for the card's chart. Failed series are left out. */
export function getSavedSeries(g: SavedGraph): Promise<PreviewSeries[]> {
  let p = previews.get(g.id);
  if (!p) {
    p = Promise.all(
      g.series.map(async (x, i): Promise<PreviewSeries> => {
        const all = (await getSeriesPoints(x.slug, x.locationShortName || g.locationShortName, g.currency, g.id)).filter((pt) => pt.historical !== undefined);
        const last = all[all.length - 1];
        const from = last ? new Date(last.date) : null;
        from?.setUTCFullYear(from.getUTCFullYear() - 1);
        const start = from ? from.toISOString().slice(0, 10) : "";
        return { key: `${x.slug}-${x.locationShortName}-${i}`, name: x.productName, color: SERIES_COLORS[i % SERIES_COLORS.length]!, points: all.filter((pt) => pt.date >= start).map((pt) => ({ date: pt.date, label: pt.label, historical: pt.historical })) };
      }),
    ).catch(() => []);
    previews.set(g.id, p);
  }
  return p;
}

/** Average month-on-month change (%) of the series that have two prices a month apart; null when none has. */
export function basketMom(series: PreviewSeries[]): number | null {
  const changes: number[] = [];
  for (const s of series) {
    const last = s.points[s.points.length - 1];
    if (!last) continue;
    const back = new Date(last.date);
    back.setUTCMonth(back.getUTCMonth() - 1);
    const cutoff = back.toISOString().slice(0, 10);
    const prior = [...s.points].reverse().find((pt) => pt.date <= cutoff);
    if (prior?.historical && last.historical !== undefined) changes.push(((last.historical - prior.historical) / prior.historical) * 100);
  }
  return changes.length ? Math.round((changes.reduce((a, b) => a + b, 0) / changes.length) * 10) / 10 : null;
}
