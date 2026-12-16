import { CATEGORIES, CONTINENTS, PRODUCTS, findProduct, type Category, type Continent, type Product } from "@/data/products";
import { gradesOf, locationsOf, matchCatalogue, type CatalogueProduct } from "@/data/catalogue";
import {
  ANALYST_INSIGHTS,
  CHAT_THREADS,
  DISRUPTIONS,
  DISRUPTION_KPI_BASELINE,
  DISRUPTION_METHODOLOGY,
  NEWS_FEED,
  REPORTS,
  STORIES,
  WORKSPACES,
} from "@/data/content";
import { buildDisruptionFeed, type DisruptionFeed } from "@/data/disruptions";
import { buildSeries, type Range, type SeriesPoint } from "@/data/series";
import { USE_MOCK, fileUrl, http, mock } from "@/lib/http";
import { CURRENT_USER, type CurrentUser } from "@/data/user";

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

/*
 * Search Products panel. The reference app calls `catalog/search?q=` (products with their industry and sub category),
 * `catalog/locations?productId=` and `catalog/specs?productId=&locationCode=`; these three keep that split.
 */

/** Products whose name contains `q` (every product for an empty `q`), each with its industry and sub category. */
export const searchCatalogue = (q: string): Promise<CatalogueProduct[]> => mock(matchCatalogue(q), 150);

/** Locations a product is priced in. */
export const listProductLocations = (slug: string): Promise<string[]> => mock(locationsOf(slug), 100);

/** Grades / specifications a product is priced in at one location. */
export const listProductGrades = (slug: string, location: string): Promise<string[]> => mock(gradesOf(slug, location), 100);

/** "Jane Mary Doe" -> "JD" (first and last word). */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] ?? "") + (words.length > 1 ? words[words.length - 1]![0]! : "")).toUpperCase() || "?";
};

/** The signed-in user: `GET /api/v1/user-panel/profile` (same call as the old panel's account menu). */
export async function getCurrentUser(): Promise<CurrentUser> {
  if (USE_MOCK) return mock(CURRENT_USER, 150);
  const { data } = await http.get("/v1/user-panel/profile");
  const profile = data?.data ?? {};
  const name = String(profile.Name ?? "").trim() || "My account";
  const image = typeof profile.Image === "string" ? profile.Image.replace(/^\/+/, "") : "";
  return {
    id: String(profile.RegistrationID ?? ""),
    name,
    initials: initialsOf(name),
    // The API has no plan name for users yet; the old panel shows "Customer" too.
    roleLabel: "Customer",
    // Only uploaded photos are served; the API's default placeholder is not, so the initials show instead.
    avatarUrl: image.startsWith("uploaded-files/") ? fileUrl(image) : undefined,
  };
}

/** Ends the session. The old panel does the same with `POST /api/v1/user-panel/logout`. */
export async function logout(): Promise<void> {
  if (USE_MOCK) return mock(undefined, 300);
  await http.post("/v1/user-panel/logout");
}

export const listInsights = () => mock(ANALYST_INSIGHTS);
/**
 * Live Disruption page: one call returns the events, the headline KPIs, the filter options and the methodology text
 * (see `DisruptionFeed`), and the page renders whatever comes back. When the API is ready, return it from
 * `http.get<DisruptionFeed>(...)` and keep this shape; filtering stays in the browser (`filterDisruptions`).
 */
export const getDisruptionFeed = (): Promise<DisruptionFeed> =>
  mock(buildDisruptionFeed(DISRUPTIONS, DISRUPTION_METHODOLOGY, DISRUPTION_KPI_BASELINE));
export const listStories = () => mock(STORIES);
export const listNewsFeed = () => mock(NEWS_FEED);
export const listWorkspaces = () => mock(WORKSPACES);
export const listChatThreads = () => mock(CHAT_THREADS, 100);
export const listReports = () => mock(REPORTS);
