/**
 * The re-branded Price Intelligence UI (`apex-theme-price-intelligence`) is a separate app.
 *
 * VITE_NEW_UI_URL is its origin, no trailing slash. Empty = same origin (production, where it is served under this
 * domain). When unset in `npm run dev` it falls back to the new app's dev server on localhost:5174.
 */
const configured = import.meta.env.VITE_NEW_UI_URL;
const base = (configured ?? (import.meta.env.DEV ? 'http://localhost:5174' : '')).replace(/\/+$/, '');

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

/** The same route on the new UI: the path and query string are kept as they are. */
export function newUiHref(pathname: string, search: string): string {
  return `${base}${pathname}${search}`;
}
