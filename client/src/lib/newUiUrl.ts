/**
 * The re-branded Price Intelligence UI (`apex-theme-price-intelligence`) is a separate app.
 *
 * VITE_NEW_UI_URL is its origin, no trailing slash. Empty (default, dev and production) = same origin: in dev this
 * server proxies the new UI's pages and files to its own dev server (see vite.config.ts), so no second port is opened.
 */
const base = (import.meta.env.VITE_NEW_UI_URL ?? '').replace(/\/+$/, '');

/** Only the text `true` (any case, spaces ignored) turns the toggle on. Unset, empty or anything else keeps it hidden. */
export function isToggleEnabled(value: string | undefined): boolean {
  return value?.trim().toLowerCase() === 'true';
}

/**
 * Whether the header shows the "Try New Dashboard" toggle. Set `VITE_DISPLAY_UI_TOGGLE_BUTTON=true|false` in the
 * `.env*` file of the build (Vite only exposes variables that start with `VITE_`). It is read when the dev server or
 * the build starts, so restart `npm run dev` after changing it.
 */
export const UI_TOGGLE_ENABLED = isToggleEnabled(import.meta.env.VITE_DISPLAY_UI_TOGGLE_BUTTON);

/** Shared with the new UI's "Switch to Old Version" toggle (same key, `old` | `new`). */
export const UI_VERSION_KEY = 'pi-ui-version';

/**
 * Where the new UI lives. It has its own prefix inside this panel's `/dashboard` root (the public website forwards
 * `/dashboard/*` to this deployment, so no website change is needed) and `client/vercel.json` rewrites it to the
 * new UI's index.html. Keep in step with `BASE` in apex-theme-price-intelligence/src/lib/paths.ts.
 */
export const NEW_UI_BASE = '/dashboard/price-intelligence';

const ACCOUNT_SCREENS: Record<string, string> = {
  '/dashboard/profile': 'profile',
  '/dashboard/change-password': 'change-password',
  '/dashboard/managesubscription': 'manage-subscription',
};

/** The new UI's screen that matches a panel route (anything without a counterpart opens Explore Products). */
export function newUiPath(pathname: string): string {
  const path = pathname.toLowerCase().replace(/\/+$/, '') || '/';
  if (path === '/dashboard/index') return `${NEW_UI_BASE}/index`;
  const product = /^\/price-trend-dashboard\/([^/]+)$/.exec(path);
  if (product) return `${NEW_UI_BASE}/price-trends/${product[1]}`;
  // Account screens exist in the new UI too.
  const account = ACCOUNT_SCREENS[path];
  if (account) return `${NEW_UI_BASE}/account/${account}`;
  return `${NEW_UI_BASE}/explore-products`;
}

/** Full URL of the matching new UI screen (same origin). */
export function newUiHref(pathname: string): string {
  return `${base}${newUiPath(pathname)}`;
}
