import { CATEGORIES, CONTINENTS, PRODUCTS, findProduct, type Product } from "@/data/products";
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
  /** "All" or a category id. */
  category: string;
  /** "All" or a location id. */
  location: string;
  page: number;
  pageSize: number;
}

/** One card of the Explore grid. A locked item (not subscribed) carries no price. */
export interface ExploreItem {
  id: string;
  slug: string;
  name: string;
  category: string;
  region?: string;
  unit?: string;
  price?: number | null;
  momPct?: number | null;
  qoqPct?: number | null;
  /** Not subscribed: shown blurred with an upgrade prompt. */
  locked: boolean;
}

export interface ExploreResult {
  items: ExploreItem[];
  total: number;
  /** Count of every commodity in the catalogue (drives the "Unlock all N commodities" prompt). */
  catalogueTotal: number;
}

export interface ExploreFilterOptions {
  categories: { id: string; name: string }[];
  locations: { id: string; name: string }[];
}

/** The category and location choices of the Explore filters. */
export async function getExploreFilters(): Promise<ExploreFilterOptions> {
  if (USE_MOCK) {
    return mock({ categories: CATEGORIES.map((c) => ({ id: c, name: c })), locations: CONTINENTS.map((c) => ({ id: c, name: c })) });
  }
  const { data } = await http.get("/v1/user-panel/explore-products/filters");
  const d = data?.data ?? {};
  const pick = (rows: unknown) => (Array.isArray(rows) ? rows : []).map((r: { id: number; name: string }) => ({ id: String(r.id), name: String(r.name) }));
  return { categories: pick(d.categories), locations: pick(d.locations) };
}

/**
 * Explore Products: every price-tracked product, the subscribed ones first with their price and change, the rest locked.
 * `GET /v1/user-panel/explore-products` (a product shows its price at your most recent subscribed location).
 */
export async function listProducts(q: ExploreQuery): Promise<ExploreResult> {
  if (!USE_MOCK) {
    const { data } = await http.get("/v1/user-panel/explore-products", {
      params: {
        page: q.page,
        limit: q.pageSize,
        type: q.type,
        ...(q.search.trim() ? { search: q.search.trim() } : {}),
        ...(q.category !== "All" ? { categoryId: q.category } : {}),
        ...(q.location !== "All" ? { locationId: q.location } : {}),
      },
    });
    const d = data?.data ?? {};
    return { items: Array.isArray(d.items) ? d.items : [], total: Number(d.total) || 0, catalogueTotal: Number(d.catalogueTotal) || 0 };
  }
  const needle = q.search.trim().toLowerCase();
  let rows = PRODUCTS.filter((p) => {
    if (needle && !`${p.name} ${p.category} ${p.region}`.toLowerCase().includes(needle)) return false;
    if (q.category !== "All" && p.category !== q.category) return false;
    if (q.location !== "All" && p.continent !== q.location) return false;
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


/*
 * Search Products panel. The reference app calls `catalog/search?q=` (products with their industry and sub category),
 * `catalog/locations?productId=` and `catalog/specs?productId=&locationCode=`; these three keep that split.
 */

/** A choice in the panel's Location and Grade columns: `value` goes in the URL, `label` is shown. */
export interface PanelChoice {
  value: string;
  label: string;
  /** The location id (locations only), needed to send a subscription request for it. */
  id?: number;
}

let catalogueLoad: Promise<CatalogueProduct[]> | undefined;
/** The whole product tree, fetched once per page load (`GET /product-catalogue`, about 1,200 small rows). */
function loadCatalogue(): Promise<CatalogueProduct[]> {
  catalogueLoad ??= http.get("/v1/user-panel/product-catalogue").then(
    ({ data }) => (Array.isArray(data?.data) ? (data.data as CatalogueProduct[]) : []),
    (error) => {
      catalogueLoad = undefined; // try again next time
      throw error;
    },
  );
  return catalogueLoad;
}

/** Products whose name contains `q` (every product for an empty `q`), each with its industry and sub category. */
export async function searchCatalogue(q: string): Promise<CatalogueProduct[]> {
  if (USE_MOCK) return mock(matchCatalogue(q), 150);
  const needle = q.trim().toLowerCase();
  const all = await loadCatalogue();
  return needle ? all.filter((p) => p.name.toLowerCase().includes(needle)) : all;
}

/** Locations a product is priced in: the ones the user is subscribed to, or every one when `all` (a product to request). */
export async function listProductLocations(slug: string, all = false): Promise<PanelChoice[]> {
  if (USE_MOCK) return mock(locationsOf(slug).map((l) => ({ value: l, label: l })), 100);
  const { data } = await http.get("/v1/user-panel/product-locations-for-graph", { params: { slug, ...(all ? {} : { subscribedOnly: 1 }) } });
  return (Array.isArray(data?.data?.locations) ? data.data.locations : []).map((l: PanelChoice) => ({ value: String(l.value), label: String(l.label), id: Number(l.id) || undefined }));
}

/**
 * Grades / specifications a product is priced in at one location.
 * Provision for a later release: the database has no grade data yet, so the real API returns none and the panel then
 * skips the Grade step. When grades exist, return them here (e.g. `GET /product-grades?slug=&location=`, `{ value, label }`
 * rows) and the Grade column fills in and becomes a required choice, with no change to the panel.
 */
export async function listProductGrades(slug: string, location: string): Promise<PanelChoice[]> {
  if (USE_MOCK) return mock(gradesOf(slug, location).map((g) => ({ value: g, label: g })), 100);
  return [];
}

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
