# apex-theme-price-intelligence

Re-branded Price Intelligence UI. It is the "new UI" a user reaches from the **Try New Dashboard** button in the
existing user panel, and it carries a matching **Switch to Old Version** toggle in its top bar.

Source of truth for the design: Figma file *Re - Branding* (page "Price Intellignece", section "Final FLow").
Where the Figma has no frame, the staging Price Intelligence app was used as the reference.

## Stack

Vite 7 · React 18 · TypeScript 5.9 · Tailwind 3.4 (with the `@procure-resource/ui` preset) · Radix + CVA via
`@procure-resource/ui` · Recharts · lucide-react · axios · react-router · Vitest · ESLint 9.

## Run it

Normally you do not start this app by hand: **`npm run dev` inside `client/` starts the user panel and this app
together** (panel on 5173, this app on 5174, set `NEW_UI_PORT` to change it). The first run installs this app's packages and
builds the library copy automatically. `npm run dev:panel` starts the panel alone. Ctrl+C stops both.

Open the new UI at `http://localhost:5174/dashboard/price-intelligence/index`.

`procure-resource-ui/` is a copy of the shared component library (from `C:\APEX 2.0\procure-resource-ui`, without
`.git` / `.github`). The app depends on it with `"@procure-resource/ui": "file:./procure-resource-ui"`. To run this
app on its own:

```bash
npm run ui:build   # installs + builds ./procure-resource-ui (emits ./procure-resource-ui/dist)
npm install
npm run dev        # http://localhost:5174
```

Other scripts: `npm run build`, `npm run type-check`, `npm run lint`, `npm test`.
After changing the library, rebuild it (`npm --prefix procure-resource-ui run build`): the automatic first-run setup
only builds it when `procure-resource-ui/dist` is missing.

## Deploying (Vercel, Root Directory = `client`)

One Vercel project serves both UIs:

- `npm run build` in `client/` builds the panel, then `client/scripts/build-new-ui.mjs` builds this app and copies it into
  `client/dist/new/`. The Vercel project needs **Settings > General > "Include source files outside of the Root
  Directory in the Build Step"** turned on, otherwise the build cannot read this folder (the script says so).
- This app is built with Vite base `/panel-assets/new/`. The website already forwards `/panel-assets/*` to the
  deployment, and `client/vercel.json` maps it onto `dist/new/`.
- `client/vercel.json` rewrites `/dashboard/price-intelligence` and everything below it to `/new/index.html`. The prefix
  sits inside the panel's `/dashboard` root, which the website already forwards, so no website change is needed.
  Every other path still serves the panel. Keep `BASE` in `src/lib/paths.ts` and `NEW_UI_BASE` in
  `client/src/lib/newUiUrl.ts` in step with those rewrites.
- It runs on mock data (`VITE_USE_MOCK` is not set, mock is the default). The panel's toggle is hidden unless
  `VITE_DISPLAY_UI_TOGGLE_BUTTON=true` is set for that build.

## Routes

All under `/dashboard/price-intelligence`:

| Route | Screen (Figma frame) |
|---|---|
| `/index` | Dashboard landing (Hero Visual, subscriptions, reports) |
| `/explore-products` | Price Analysis (filters, cards, premium locked cards) |
| `/price-trends/:slug` | Product detail (chart, KPIs, insights) + Cost Breakdown view |
| `/compare` | Compare products (Search Products drawer) |
| `/news` | Newsroom |
| `/live-disruption` | Market Disruptions (map / table, methodology modal) |
| `/my-workspace` | My Space (saved dashboards) |
| `/claight-agent` | Inrity AI chat |

The old panel's `/dashboard/pricetrend` redirects to Explore Products.

## Data

Every screen reads from `src/services/priceIntelligence.ts`. Screens are moved from mock data to the real API one at a
time; a function that is wired calls the API when `VITE_USE_MOCK=false` (set in `.env.development`, so `npm run dev` uses
the real API) and returns mock data otherwise (the hosted preview). The HTTP client (`src/lib/http.ts`) uses the old
panel's session cookies and `x-auth-token` (read from `client/.env*`), renews an expired session once, and sends the user
to `/account/login` if that fails.

Wired so far:
- Current user (`GET /v1/user-panel/profile`) -> header, account menu, Inrity AI greeting.
- Account screens (`src/pages/account/`, services in `src/services/account.ts`), opened from the account menu: Profile
  (`/account/profile`), Change Password (`/account/change-password`) and Manage Subscription
  (`/account/manage-subscription`). Same API calls as the old panel's pages. Help Center still opens the old panel.

Still mock: everything else.

Original note: To integrate the API, replace each function body
with an `http` call (`src/lib/http.ts`, axios) and keep the signatures; set `VITE_USE_MOCK=false`.

## Switching between UIs

The old panel (`client/`) has a **Try New Dashboard** button in its top bar; this app has **Switch to Old Version**
in its top bar. Each opens the matching route on the other app and writes `localStorage["pi-ui-version"]`
(`new` / `old`).

- The old panel only shows its **Try New Dashboard** toggle when `VITE_DISPLAY_UI_TOGGLE_BUTTON=true` is set in
  `client/.env.development` (or the `.env*` file used for a build). Anything else, including unset, hides it. Vite only
  exposes `VITE_`-prefixed variables to the browser and reads them at start, so restart the dev server after changing
  it. This app's own **Switch to Old Version** toggle is not affected, so nobody gets stuck on the new UI.
- `VITE_NEW_UI_URL` (old panel) is the origin of this app; unset in dev it defaults to `http://localhost:5174`.
- `VITE_OLD_UI_URL` is the **origin** of the old panel (no path). Unset in `npm run dev` it defaults to
  `http://localhost:5173`; empty in production means same origin. Never put a path in it.
- New-UI route to old-panel route: `/index` → `/dashboard/index`, `/price-trends/<slug>` →
  `/price-trend-dashboard/<slug>`, every other screen → `/dashboard/pricetrend`.
- Panel route to new-UI route (built in `client/src/lib/newUiUrl.ts`): `/dashboard/index` →
  `/dashboard/price-intelligence/index`, `/price-trend-dashboard/<slug>` → `/dashboard/price-intelligence/price-trends/<slug>`,
  every other panel screen → `/dashboard/price-intelligence/explore-products`.
- Because the new UI has its own URL prefix, the two UIs never fight over a path: in production Vercel decides by
  prefix (see Deploying), and no cookie or gateway rule is needed. This app still redirects the panel's old paths to its
  own screens, which only matters if someone opens them on this app's dev server directly.

## Known gaps

- The world map is a stylised dot grid (no map library in the agreed stack).
- Premium/locked state, Pro plan upsell, Export, Save to My Workspace and Add to Dashboard are UI-only.
- Module Federation (`@module-federation/vite`) is not configured: the app runs standalone.
