import axios from "axios";
import { findProduct } from "@/data/products";
import { buildSeries, type Range, type SeriesPoint } from "@/data/series";
import { USE_MOCK, http, mock } from "@/lib/http";
import { toProductInfo, type ProductInfo } from "@/services/productInfo";

/**
 * Product page data (`/price-trends?product=<slug>`). Real API, the same calls the old panel's product graph makes:
 *  - `POST /v1/user-panel/price-trend-product-data`  header, latest price, the price changes, the text tabs and links;
 *  - `POST /v1/user-panel/price-trend-product-graph`  the price history (`data[]`; forecast points flagged `isForecast`);
 *  - `POST /v1/user-panel/product-filter-data`        the locations the user is subscribed to, the currencies and units.
 * Every call takes `{ productURL, countryShortName, currency, unitId }`; empty values make the API pick its defaults.
 */

export interface TrendFilters {
  /** Location code (`CountryShortName`); empty = the first location the user is subscribed to. */
  location: string;
  /** Currency code, e.g. "usd"; empty = USD. */
  currency: string;
  /** Set when viewing a saved graph: the API then lets the user preview its products even without a current subscription. */
  savedGraphId?: number;
}

/** One paragraph (`p`) or one list item (`li`) of a text tab. */
export interface TextBlock {
  kind: "p" | "li";
  text: string;
}

export interface TrendLink {
  title: string;
  description?: string;
  href: string;
}

export interface TrendChange {
  /** Percent, or null when the API has no value for the period. */
  percent: number | null;
  previousPrice: number | null;
}

export interface ProductTrend {
  id: number;
  /** API id of the location shown (the export needs it). */
  locationId: number;
  /** Unit of the prices (what the saved graph and Add Series use). */
  unitId: string;
  info: ProductInfo;
  slug: string;
  name: string;
  /** Unit name, e.g. "Metric Ton". */
  unit: string;
  currency: string;
  /** Location code and display name actually used by the API. */
  location: string;
  locationName: string;
  price: number;
  /** Date of the latest actual price. */
  priceDate: string;
  month: TrendChange;
  quarter: TrendChange;
  year: TrendChange;
  forecastedPrice: number | null;
  forecastDate: string | null;
  /** The whole history plus the forecast; `sliceRange` trims it. */
  series: SeriesPoint[];
  tabs: { drivers: TextBlock[]; supply: TextBlock[]; players: TextBlock[]; applications: TextBlock[]; news: TrendLink[]; reports: TrendLink[] };
}

export interface TrendFilterOptions {
  locations: { value: string; label: string }[];
  currencies: string[];
}

/** The user has no active subscription for the product (or the chosen location); `target` feeds "Request access". */
export class NotSubscribedError extends Error {
  constructor(
    message: string,
    readonly target?: { productId: number; productName: string; locationId?: number; locationName?: string },
  ) {
    super(message);
  }
}

type Row = Record<string, unknown>;
const asRow = (v: unknown): Row => (typeof v === "object" && v !== null && !Array.isArray(v) ? (v as Row) : {});
const rows = (v: unknown): Row[] => (Array.isArray(v) ? v.map(asRow) : []);
const asText = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v).trim() : "");

const WEBSITE = ((import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? "").replace(/\/+$/, "");

/** An HTML snippet from the editor -> one plain line per paragraph / list item (tags and entities removed). */
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " ", rsquo: "\u2019", lsquo: "\u2018", rdquo: "\u201d", ldquo: "\u201c", ndash: "\u2013", mdash: "\u2014", hellip: "\u2026", deg: "\u00b0" };
const decode = (line: string) =>
  line.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (all, name: string) => {
    if (name[0] === "#") return String.fromCodePoint(name[1]?.toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
    return ENTITIES[name.toLowerCase()] ?? all;
  });

/** Editor HTML -> paragraphs and list items in order, so lists stay lists. Text without p/li tags becomes one paragraph per line. */
export function toBlocks(html: unknown): TextBlock[] {
  const source = asText(html);
  const clean = (t: string) => decode(t.replace(/<[^>]+>/g, "")).replace(/\u00a0/g, " ").replace(/\s+/g, " ").trim();
  const blocks: TextBlock[] = [];
  for (const m of source.matchAll(/<(li|p)\b[^>]*>([\s\S]*?)<\/\1>/gi)) {
    const text = clean(m[2] ?? "");
    if (text) blocks.push({ kind: m[1]!.toLowerCase() === "li" ? "li" : "p", text });
  }
  return blocks.length ? blocks : toBullets(source).map((text) => ({ kind: "p" as const, text }));
}

export function toBullets(html: unknown): string[] {
  return asText(html)
    .replace(/<\/(p|li|div|h\d)>|<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map((line) => decode(line).replace(/\u00a0/g, " ").trim())
    .filter(Boolean);
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Aug 2026": the month with the full year, like the .NET graph and its Excel export. */
const monthLabel = (iso: string) => `${MONTHS[Number(iso.slice(5, 7)) - 1] ?? ""} ${iso.slice(0, 4)}`;

/** `data[]` of the graph call -> chart points, oldest first. The dashed forecast starts at the last actual point so the lines join. */
export function toSeries(rowsIn: unknown, forecastCount: number): SeriesPoint[] {
  const points = rows(rowsIn)
    .map((r) => ({ date: asText(r.date).slice(0, 10), value: Number(r.price), forecast: r.isForecast === true || r.isForecast === 1 || r.isForecast === "1" }))
    .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && Number.isFinite(p.value))
    .sort((a, b) => a.date.localeCompare(b.date));
  const flagged = rows(rowsIn).some((r) => "isForecast" in r);
  const firstForecast = points.length - Math.max(0, Math.min(points.length, forecastCount));
  const isForecast = (p: { forecast: boolean }, i: number) => (flagged ? p.forecast : i >= firstForecast);
  // Monthly data is labelled "Aug 2026"; when several points fall in one month (daily / weekly prices) the day is added too,
  // so every point has its own label ("12 Aug 2026") on the axis and in the tooltip.
  const dense = new Set(points.map((p) => p.date.slice(0, 7))).size < points.length;
  const labelOf = (iso: string) => (dense ? `${Number(iso.slice(8, 10))} ${monthLabel(iso)}` : monthLabel(iso));
  const out: SeriesPoint[] = points.map((p, i) => ({ date: p.date, label: labelOf(p.date), ...(isForecast(p, i) ? { forecast: p.value } : { historical: p.value }) }));
  const join = out.findIndex((p) => p.forecast !== undefined) - 1;
  if (join >= 0 && out[join]!.historical !== undefined) out[join] = { ...out[join]!, forecast: out[join]!.historical };
  return out;
}

const RANGE_MONTHS: Record<Range, number> = { "3M": 3, "6M": 6, "1Y": 12, "3Y": 36, "5Y": 60, Max: 0 };

/** The last `range` of history (counted back from the latest actual price) plus every forecast point. */
export function sliceRange(series: SeriesPoint[], range: Range): SeriesPoint[] {
  const months = RANGE_MONTHS[range];
  const lastActual = [...series].reverse().find((p) => p.historical !== undefined);
  if (!months || !lastActual) return series;
  const from = new Date(lastActual.date);
  from.setUTCMonth(from.getUTCMonth() - months);
  const start = from.toISOString().slice(0, 10);
  return series.filter((p) => p.date >= start);
}

function toChange(counter: Row, prefix: string): TrendChange {
  const percent = Number(counter[`${prefix}ChangePer`]);
  const previous = Number(counter[`${prefix}ChangePrice`]);
  const available = counter[`${prefix}ChangeAvailable`] === true && counter[`${prefix}ChangePer`] != null && Number.isFinite(percent);
  return { percent: available ? percent : null, previousPrice: available && Number.isFinite(previous) ? previous : null };
}

const links = (list: unknown, titleKeys: string[], base: string): TrendLink[] =>
  rows(list)
    .map((r) => ({ title: titleKeys.map((k) => asText(r[k])).find(Boolean) ?? "", description: asText(r.ShortDescription) || undefined, href: asText(r.Url) ? `${WEBSITE}/${base}/${asText(r.Url)}` : "" }))
    .filter((l) => l.title && l.href);

/** The product page's data for a location and currency. Throws `NotSubscribedError` when the user has no access. */
export async function getProductTrend(slug: string, { location, currency, savedGraphId }: TrendFilters): Promise<ProductTrend> {
  if (USE_MOCK) return mock(mockTrend(slug), 200);
  const body = { productURL: slug, countryShortName: location, currency, unitId: "" };
  const [info, graph] = await Promise.all([
    http.post("/v1/user-panel/price-trend-product-data", body).catch((error: unknown) => {
      if (axios.isAxiosError(error) && (error.response?.status === 403 || /subscri/i.test(String(error.response?.data?.message ?? "")))) {
        const d = asRow(error.response?.data?.data);
        const productId = Number(d.productId);
        const locationId = Number(d.locationId);
        throw new NotSubscribedError(
          String(error.response?.data?.message ?? "You are not subscribed to this product"),
          productId > 0 ? { productId, productName: asText(d.productName), ...(locationId > 0 ? { locationId, locationName: asText(d.locationName) } : {}) } : undefined,
        );
      }
      throw error;
    }),
    // The page still loads without the chart (an empty chart) if only this call fails.
    http.post("/v1/user-panel/price-trend-product-graph", savedGraphId ? { ...body, savedGraphId } : body).catch(() => ({ data: {} })),
  ]);

  const data = asRow(info.data?.data);
  const g = asRow(graph.data?.data);
  const product = asRow(data.product);
  const country = asRow(data.country);
  const price = Number(data.currentPrice);
  if (!asText(product.Name) || !Number.isFinite(price)) throw new Error("Unable to load this product right now.");

  const series = toSeries(g.data, Number(g.forecastCount) || 0);
  const lastActual = [...series].reverse().find((p) => p.historical !== undefined);
  const lastForecast = [...series].reverse().find((p) => p.forecast !== undefined && p.historical === undefined);
  const counter = asRow(data.priceChangeCounter);
  const infoText = asRow(data.PriceTrendsOtherInfo);

  return {
    id: Number(product.ProductID) || 0,
    locationId: Number(country.CountryId) || 0,
    unitId: asText(asRow(data.unit_data).UnitId),
    info: toProductInfo(data, asText(product.Name)),
    slug: asText(product.Url) || slug,
    name: asText(product.Name),
    unit: asText(asRow(data.unit_data).Name) || "Metric Ton",
    currency: asText(data.currency) || currency || "usd",
    location: asText(country.CountryShortName) || location,
    locationName: asText(country.CountryName) || asText(country.CountryShortName) || location,
    price,
    priceDate: lastActual?.date ?? "",
    month: toChange(counter, "Month"),
    quarter: toChange(counter, "Quator"),
    year: toChange(counter, "Yearly"),
    forecastedPrice: lastForecast?.forecast ?? null,
    forecastDate: lastForecast?.date ?? null,
    series,
    tabs: {
      drivers: toBlocks(infoText.Directs),
      supply: toBlocks(infoText.Facts),
      players: toBlocks(infoText.TopPlayers),
      applications: toBlocks(infoText.Weather),
      news: links(data.article_list, ["Title"], "news-and-articles"),
      reports: links(data.pcr_report_list, ["ShortName", "Name"], "cost-analysis"),
    },
  };
}

/** Locations the user may open this product in, plus the currencies (`POST /product-filter-data`). */
export async function getTrendFilters(slug: string): Promise<TrendFilterOptions> {
  if (USE_MOCK) return mock({ locations: [{ value: "NW Europe", label: "NW Europe" }, { value: "China", label: "China" }], currencies: ["usd", "eur"] }, 100);
  const { data } = await http.post("/v1/user-panel/product-filter-data", { productURL: slug });
  const d = asRow(data?.data);
  return {
    locations: rows(d.Locations)
      .map((r) => ({ value: asText(r.CountryShortName) || asText(r.CountryName), label: asText(r.CountryName) || asText(r.CountryShortName) }))
      .filter((l) => l.value),
    currencies: rows(d.Currency).map((r) => asText(r.currencyName)).filter(Boolean),
  };
}

function mockTrend(slug: string): ProductTrend {
  const p = findProduct(slug);
  const series = buildSeries(p.slug, p.price, "Max");
  const forecast = [...series].reverse().find((s) => s.forecast !== undefined);
  const lines = ["Demand follows downstream tyre, packaging and consumer-goods output.", "Feedstock costs and cracker run-rates are the main short-term price drivers."];
  return {
    id: 0, locationId: 0, unitId: "", info: { name: p.name, category: "", subCategory: "", description: "", before: "", after: "", details: [] }, slug: p.slug, name: p.name, unit: "Metric Ton", currency: "usd", location: "NW Europe", locationName: "NW Europe", price: p.price, priceDate: "2026-08-01",
    month: { percent: p.momPct, previousPrice: null }, quarter: { percent: p.qoqPct, previousPrice: null }, year: { percent: null, previousPrice: null },
    forecastedPrice: forecast?.forecast ?? null, forecastDate: forecast?.date ?? null, series,
    tabs: { drivers: lines.map((text) => ({ kind: "p" as const, text })), supply: [], players: [], applications: [], news: [], reports: [] },
  };
}

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Rows of the "Download" file, as the old panel builds it: `POST /export-graph` returns the monthly prices (stored procedure
 * P_ExportData) of the product at the location, in the chosen currency; rows are "Jan-2026, price". If that call fails (or in
 * mock mode) the points of `fallback` are exported instead, with their type.
 */
export async function getExportRows(trend: ProductTrend, fallback: SeriesPoint[]): Promise<Array<Array<string | number>>> {
  const own = () => [
    ["Date", `Price (${trend.unit})`, "Type"],
    ...fallback.map((p) => [p.date, p.historical ?? p.forecast ?? "", p.historical === undefined ? "Forecast" : "Actual"] as Array<string | number>),
  ];
  if (USE_MOCK || !trend.id || !trend.locationId) return own();
  try {
    const { data } = await http.post("/v1/user-panel/export-graph", { currency: trend.currency, graphProductLocation: [{ productId: trend.id, locationId: trend.locationId }] });
    const series = Array.isArray(data?.data?.series) ? (data.data.series as { label?: string; rows?: { month: number; year: number; price: number }[] }[]) : [];
    const first = series[0];
    if (!first?.rows) return own();
    return [["Date", first.label ?? trend.name], ...first.rows.map((r) => [`${MONTH_NAMES[r.month - 1]}-${r.year}`, r.price] as Array<string | number>)];
  } catch {
    return own();
  }
}

/** Price points of one more series (a product at a location) of a saved graph, same shape as the main series. */
export async function getSeriesPoints(slug: string, location: string, currency: string, savedGraphId = 0, unitId = ""): Promise<SeriesPoint[]> {
  if (USE_MOCK) return mock(buildSeries(slug, findProduct(slug).price, "Max"), 150);
  try {
    const { data } = await http.post("/v1/user-panel/price-trend-product-graph", { productURL: slug, countryShortName: location, currency, unitId, ...(savedGraphId ? { savedGraphId } : {}) });
    return toSeries(asRow(data?.data).data, Number(asRow(data?.data).forecastCount) || 0);
  } catch {
    return [];
  }
}
