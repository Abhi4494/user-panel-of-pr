import { CATEGORIES, CONTINENTS, PRODUCTS, findProduct, type Category, type Continent, type Product } from "@/data/products";
import { ANALYST_INSIGHTS, CHAT_THREADS, DISRUPTIONS, NEWS_FEED, REPORTS, STORIES, WORKSPACES } from "@/data/content";
import { buildSeries, type Range, type SeriesPoint } from "@/data/series";
import { USE_MOCK, http, mock } from "@/lib/http";

/**
 * Data access for every page. Today every function resolves mock data; when the API is ready replace the
 * body of each function with an `http.get(...)` call (see `src/lib/http.ts`) and keep the signatures.
 */

export interface ExploreQuery {
  search: string;
  type: "All" | "Movers" | "Losers";
  category: "All" | Category;
  continent: "All" | Continent;
  page: number;
  pageSize: number;
}

export interface ExploreResult {
  items: Product[];
  total: number;
  /** Count of every commodity in the catalogue (drives the "Unlock all N commodities" prompt). */
  catalogueTotal: number;
}

export function listProducts(q: ExploreQuery): Promise<ExploreResult> {
  const needle = q.search.trim().toLowerCase();
  let rows = PRODUCTS.filter((p) => {
    if (needle && !`${p.name} ${p.category} ${p.region}`.toLowerCase().includes(needle)) return false;
    if (q.category !== "All" && p.category !== q.category) return false;
    if (q.continent !== "All" && p.continent !== q.continent) return false;
    if (q.type === "Movers" && p.momPct <= 0) return false;
    if (q.type === "Losers" && p.momPct >= 0) return false;
    return true;
  });
  // Plan-covered commodities first, premium ones after.
  rows = [...rows].sort((a, b) => Number(a.locked) - Number(b.locked));
  const start = (q.page - 1) * q.pageSize;
  return mock({ items: rows.slice(start, start + q.pageSize), total: rows.length, catalogueTotal: PRODUCTS.length });
}

export interface ProductDetail {
  product: Product;
  series: SeriesPoint[];
  currentPrice: number;
  forecastedPrice: number;
}

export function getProductDetail(slug: string | undefined, range: Range): Promise<ProductDetail> {
  const product = findProduct(slug);
  const series = buildSeries(product.slug, product.price, range);
  const lastForecast = [...series].reverse().find((s) => s.forecast !== undefined)?.forecast ?? product.price;
  return mock({ product, series, currentPrice: product.price, forecastedPrice: lastForecast }, 200);
}

export function getComparison(slugs: string[], range: Range): Promise<{ product: Product; series: SeriesPoint[] }[]> {
  return mock(slugs.map((slug) => ({ product: findProduct(slug), series: buildSeries(slug, findProduct(slug).price, range, 4) })), 200);
}

export const listCatalogueFacets = () => ({ categories: CATEGORIES, continents: CONTINENTS });

/** Ends the session. The old panel does the same with `POST /api/v1/user-panel/logout`. */
export async function logout(): Promise<void> {
  if (USE_MOCK) return mock(undefined, 300);
  await http.post("/v1/user-panel/logout");
}

export const listInsights = () => mock(ANALYST_INSIGHTS);
export const listDisruptions = () => mock(DISRUPTIONS);
export const listStories = () => mock(STORIES);
export const listNewsFeed = () => mock(NEWS_FEED);
export const listWorkspaces = () => mock(WORKSPACES);
export const listChatThreads = () => mock(CHAT_THREADS, 100);
export const listReports = () => mock(REPORTS);
