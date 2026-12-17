import { REPORTS } from "@/data/content";
import { PRODUCTS } from "@/data/products";
import { buildSeries } from "@/data/series";
import { USE_MOCK, http, mock } from "@/lib/http";

/** Dashboard data. Real API when `VITE_USE_MOCK=false`, the mock data otherwise. */

export interface RecentSubscription { name: string; startedAt: string }
export interface DashboardOverview {
  /** Active subscriptions (a product at a location counts once each). */
  subscriptions: number;
  /** Products tracked for price trends. */
  products: number;
  /** Most recently started subscriptions, one per product. */
  recent: RecentSubscription[];
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  if (USE_MOCK) {
    const day = 86_400_000;
    return mock({
      subscriptions: 148,
      products: 12000,
      recent: ["Styrene", "Chlorine", "Naphtha", "Ethylene"].map((name, i) => ({ name, startedAt: new Date(Date.now() - (i + 2) * day).toISOString() })),
    });
  }
  const { data } = await http.get("/v1/user-panel/price-trend-dashboard");
  const d = data?.data ?? {};
  const recent = (Array.isArray(d.subscriptionProductList) ? d.subscriptionProductList : [])
    .map((p: { Name?: string; StartDate?: string }) => ({ name: String(p.Name ?? ""), startedAt: String(p.StartDate ?? "") }))
    .filter((p: RecentSubscription) => p.name)
    .sort((a: RecentSubscription, b: RecentSubscription) => Date.parse(b.startedAt) - Date.parse(a.startedAt))
    .slice(0, 4);
  return { subscriptions: Number(d.subscriptionCount) || 0, products: Number(d.productCount) || 0, recent };
}

export interface TopGainer {
  slug: string;
  name: string;
  region: string;
  unit: string;
  price: number;
  /** Price change in percent (positive for a gainer). */
  momPct: number;
  /** Price history, oldest first, for the hero chart; `label` is "Aug 26". */
  series: { label: string; value: number }[];
}

/**
 * Biggest price risers (latest price against about 30 days earlier) among the user's newest active subscriptions, best
 * first, each with its price history. Feeds the hero carousel. Mock data when `VITE_USE_MOCK` is on.
 */
export async function getTopGainers(limit = 3): Promise<TopGainer[]> {
  if (!USE_MOCK) {
    const { data } = await http.get("/v1/user-panel/top-gainers", { params: { limit } });
    return (Array.isArray(data?.data) ? data.data : []) as TopGainer[];
  }
  const rows = PRODUCTS.filter((p) => !p.locked && p.momPct > 0)
    .sort((a, b) => b.momPct - a.momPct)
    .slice(0, limit)
    .map((p): TopGainer => ({
      slug: p.slug,
      name: p.name,
      region: p.region,
      unit: p.unit,
      price: p.price,
      momPct: p.momPct,
      series: buildSeries(p.slug, p.price, "3Y").flatMap((pt) => (pt.historical === undefined ? [] : [{ label: pt.label, value: pt.historical }])),
    }));
  return mock(rows, 200);
}

export interface Bookmark { id: number; title: string; subtitle: string; values: number[] }
export interface BookmarkSummary { total: number; items: Bookmark[] }

/** Saved graphs ("bookmarks"): the count plus the first two with a small price line. */
export async function getBookmarks(): Promise<BookmarkSummary> {
  if (USE_MOCK) {
    return mock({ total: 4, items: [
      { id: 1, title: "Palm Oil", subtitle: "Malaysia · USD/MT", values: [900, 910, 905, 930, 940, 935, 950, 960, 955, 970] },
      { id: 2, title: "Aluminium vs Coal", subtitle: "China · USD/MT", values: [2300, 2320, 2310, 2350, 2400, 2380, 2420, 2450, 2440, 2470] },
    ] });
  }
  const { data } = await http.get("/v1/user-panel/my-saved-graphs");
  const graphs: Record<string, unknown>[] = Array.isArray(data?.data) ? data.data : [];
  const items = await Promise.all(
    graphs.slice(0, 2).map(async (g): Promise<Bookmark> => {
      const names = ((g.series as { productName?: string }[] | undefined) ?? []).map((s) => s.productName).filter(Boolean);
      const title = String(g.title || names.join(" vs ") || "Saved graph");
      const subtitle = [g.locationName, g.unitName].filter(Boolean).join(" · ");
      let values: number[] = [];
      if (g.slug && g.locationShortName) {
        try {
          const res = await http.post("/v1/user-panel/price-trend-product-graph", {
            productURL: g.slug, countryShortName: g.locationShortName, unitId: g.unitId ?? "", currency: g.currency ?? "USD", savedGraphId: g.graphDashboardId,
          });
          const rows: { price?: number; isForecast?: unknown }[] = Array.isArray(res.data?.data?.data) ? res.data.data.data : [];
          const forecast = Math.max(0, Number(res.data?.data?.forecastCount) || 0);
          values = rows.slice(0, rows.length - forecast).map((r) => Number(r.price)).filter(Number.isFinite).slice(-10);
        } catch { /* the card still shows without a line */ }
      }
      return { id: Number(g.graphDashboardId), title, subtitle, values };
    }),
  );
  return { total: graphs.length, items };
}

export type ReportKind = "PCR" | "MCR";
export interface DashboardReport { id: number; title: string; blurb: string; date: string; meta: string; url: string; locked: boolean }
export interface ReportShowcase { total: number; reports: DashboardReport[] }

const WEBSITE = ((import.meta.env.VITE_WEBSITE_URL as string | undefined) ?? "").replace(/\/+$/, "");

/** Public website list page and the link of one report, per kind. */
export const REPORT_LIST_URL: Record<ReportKind, string> = { PCR: `${WEBSITE}/cost-analysis`, MCR: `${WEBSITE}/reports` };
const reportHref = (kind: ReportKind, url: string) => `${REPORT_LIST_URL[kind]}/${url}`;

const SHOWN = 5;

/** The latest reports of one kind (PCR = production cost, MCR = manufacturing/industry), those the user owns first. */
export async function getReportShowcase(kind: ReportKind): Promise<ReportShowcase> {
  if (USE_MOCK) {
    return mock({ total: 2000, reports: REPORTS.slice(0, SHOWN).map((r, i) => ({ id: i, title: r.title, blurb: r.blurb, date: r.date, meta: r.read, url: "", locked: r.locked })) });
  }
  const list = kind === "PCR" ? "pcr-reports" : "mrr-reports";
  const [reportsRes, ownedRes] = await Promise.all([
    http.get(`/v1/user-panel/${list}`, { params: { limit: 12 } }),
    // Owned = purchased. A failed lookup only means every report shows as locked.
    http.get(`/v1/user-panel/my-reports/purchases/${kind === "PCR" ? "production-cost" : "industry"}`, { params: { limit: 50 } }).catch(() => null),
  ]);
  const body = reportsRes.data?.data ?? {};
  const owned = new Set<number>((ownedRes?.data?.data?.items ?? []).map((i: { reportId?: number | null }) => Number(i.reportId)).filter(Boolean));
  const rows: Record<string, unknown>[] = Array.isArray(body.Reports) ? body.Reports : [];
  const reports = rows
    .map((r): DashboardReport => {
      const id = Number(kind === "PCR" ? r.PCReportID : r.ReportId);
      return {
        id,
        title: String((kind === "PCR" ? r.ShortName || r.Name : r.ShortTitle || r.Title) ?? ""),
        blurb: String(r.ShortDescription ?? ""),
        date: String(r.CreatedDate ?? "").replace(",", ""),
        meta: [r.CategoryName, r.CountryName].filter(Boolean).join(" · "),
        url: r.Url ? reportHref(kind, String(r.Url)) : "",
        locked: !owned.has(id),
      };
    })
    .filter((r) => r.title);
  reports.sort((a, b) => Number(a.locked) - Number(b.locked));
  return { total: Number(body.Pagination?.TotalRecords) || reports.length, reports: reports.slice(0, SHOWN) };
}

/** "2d ago" style age of an ISO date. */
export function ageLabel(iso: string): string {
  const days = Math.floor((Date.now() - Date.parse(iso)) / 86_400_000);
  if (!Number.isFinite(days)) return "";
  return days <= 0 ? "today" : days < 30 ? `${days}d ago` : days < 365 ? `${Math.floor(days / 30)}mo ago` : `${Math.floor(days / 365)}y ago`;
}
