/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** API location; empty = same origin. See `src/lib/api.ts`. */
  readonly VITE_API_BASE_URL?: string;
  /** Value of the `x-auth-token` header the API requires. */
  readonly VITE_API_AUTH_TOKEN?: string;
  /** The public website; report and news links point there. See `src/lib/websiteUrl.ts`. */
  readonly VITE_WEBSITE_URL?: string;
  /** Origin of the re-branded UI that "Try New Dashboard" opens; empty = same origin. See `src/lib/newUiUrl.ts`. */
  readonly VITE_NEW_UI_URL?: string;
  /** `true` shows the "Try New Dashboard" toggle in the header; anything else hides it. See `src/lib/newUiUrl.ts`. */
  readonly VITE_DISPLAY_UI_TOGGLE_BUTTON?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
