/**
 * Route map. The new UI lives under its own prefix inside the panel's `/dashboard` root, because the public website
 * only forwards the panel's roots (`/dashboard`, `/account`, ...) to this deployment: a prefix outside them would be
 * answered by the website, not by us. In production Vercel rewrites this prefix to the new UI's index.html
 * (client/vercel.json); the old panel's links to it are built in client/src/lib/newUiUrl.ts: keep both in step.
 */
export const BASE = "/dashboard/price-intelligence";

export const paths = {
  home: `${BASE}/index`,
  explore: `${BASE}/explore-products`,
  trends: `${BASE}/price-trends`,
  product: (slug: string) => `${BASE}/price-trends/${slug}`,
  compare: `${BASE}/compare`,
  news: `${BASE}/news`,
  disruption: `${BASE}/live-disruption`,
  workspace: `${BASE}/my-workspace`,
  inrity: `${BASE}/claight-agent`,
  /** Account screens (the account menu's Profile / Change Password / Manage Subscription). */
  profile: `${BASE}/account/profile`,
  changePassword: `${BASE}/account/change-password`,
  manageSubscription: `${BASE}/account/manage-subscription`,
} as const;

/**
 * Origin of the existing user panel that "Switch to Old Version" opens, no trailing slash.
 * Empty = same origin (production, where both UIs are served under one domain).
 * When unset in `npm run dev` it falls back to the old panel's dev server on localhost:5173.
 * Same-origin dev (NEW_UI_SAME_ORIGIN=1 in client/.env.local, this machine only) makes vite.config.ts set it empty, so the
 * link stays on whatever address this page was opened on (e.g. the website on :3000).
 * It must be an origin, not a path: a relative URL would stay on this app and bounce straight back.
 */
const OLD_UI_ORIGIN = ((import.meta.env.VITE_OLD_UI_URL as string | undefined) ?? (import.meta.env.DEV ? "http://localhost:5173" : "")).replace(/\/+$/, "");

/** The old panel's route that matches a route of this app. */
export function oldUiPath(pathname: string): string {
  if (pathname === paths.home) return "/dashboard/index";
  const product = pathname.startsWith(`${paths.trends}/`) ? pathname.slice(paths.trends.length + 1) : "";
  if (product) return `/price-trend-dashboard/${product}`;
  if (pathname === paths.profile) return "/dashboard/profile";
  if (pathname === paths.changePassword) return "/dashboard/change-password";
  if (pathname === paths.manageSubscription) return "/dashboard/managesubscription";
  return "/dashboard/pricetrend";
}

/** Full URL of a specific old-panel route (for screens the new UI does not have, e.g. Profile). */
export function oldUiUrl(path: string): string {
  return `${OLD_UI_ORIGIN}${path}`;
}

/** Full URL of the old panel for the current location. */
export function oldUiHref(pathname: string): string {
  return `${OLD_UI_ORIGIN}${oldUiPath(pathname)}`;
}

/** localStorage key shared with the old UI's "Try New Dashboard" button. */
export const UI_VERSION_KEY = "pi-ui-version";
