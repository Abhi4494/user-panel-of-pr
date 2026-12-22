# Price Intelligence (re-branded UI)

Re-branded Price Intelligence UI. It is the "new UI" a user reaches from the **Try New Dashboard** button in the
existing user panel, and it carries a matching **Switch to Old Version** toggle in its top bar.

It lives inside the panel's app (`client/`), as a second entry of the same Vite build. Paths written as `src/...` below
are relative to this folder (`client/src/features/price-intelligence/`) unless they say `client/`.

Source of truth for the design: Figma file *Re - Branding* (page "Price Intellignece", section "Final FLow").
Where the Figma has no frame, the staging Price Intelligence app was used as the reference.

## Stack

Vite 7 · React 18 · TypeScript 5.9 · Tailwind 4 (legacy `tailwind.config.ts` + the shared library's preset, with the v3
defaults restored, see below) · Radix + CVA via `@/shared-ui` (imported as `@procure-resource/ui`) · Recharts ·
lucide-react · axios · react-router · Vitest · ESLint 9.

## Where things are

| What | Where |
|---|---|
| This UI's code | `client/src/features/price-intelligence/` (`components`, `pages`, `data`, `services`, `lib`, `assets`) |
| Entry | `client/price-intelligence.html` -> `client/src/price-intelligence-main.tsx` (BrowserRouter + `App.tsx`) |
| Stylesheet | `index.css` here. Only this entry loads it, so the library's global rules never touch the old panel |
| Shared component library | `client/src/shared-ui/` (copy of `@procure-resource/ui` 1.4.1, imported through the `@procure-resource/ui` alias) |
| Tailwind config | `tailwind.config.ts` here (loaded by `@config` in `index.css`); sources are scoped with `@source` |
| Tailwind v3 look | `tailwind-v3-compat.css` here (v3 colour palette and line heights) and the base-style block in `client/src/shared-ui/styles.css` |
| Type checking | `client/tsconfig.pi.json` (this UI and the library; the old panel uses `tsconfig.app.json`) |

The library was moved here from `C:\APEX 2.0\procure-resource-ui` as source (no build step, no second `node_modules`), so
it is now this project's own copy: `Dockerfile`, `preview/` and the docs were left behind. Changes to it are made in
`client/src/shared-ui/` directly. Its internal imports use the `@/shared-ui/...` alias.

### Tailwind 4 and the v3 look

The UI was designed on Tailwind 3. It runs on Tailwind 4 now (one toolchain for the whole client), converted with
`@tailwindcss/upgrade` (class renames such as `shadow-sm` -> `shadow-xs`, `outline-none` -> `outline-hidden`) and with the
v3 defaults that v4 changed put back so nothing moves: the colour palette and the fixed `text-*` line heights
(`tailwind-v3-compat.css`), sRGB gradient blending (`bg-linear-to-*/srgb`), the default border colour, pointer cursor on
buttons and placeholder colour (`src/shared-ui/styles.css`). `shadow-card` stays a white halo on purpose: under v3 it was
ambiguous with the `card` colour and the colour won; the commented-out grey value is what the config originally meant.
Known harmless difference: `space-y-*` now puts the gap on `margin-bottom` instead of `margin-top`.

## Run it

`npm run dev` inside `client/` starts one Vite server (port 5173) that serves both UIs:

- the user panel as before;
- this UI at `/dashboard/price-intelligence/index` (the `price-intelligence-entry` plugin in `client/vite.config.ts` hands that
  prefix to `price-intelligence.html`).

Behind the Next site (`PANEL_BEHIND_NEXT=1` in `client/.env.local`) both are reached through the site (`http://localhost:3000`)
and live under `/panel-assets/`. The two toggles are plain same-origin links, so "Switch to Old Version" and "Try New
Dashboard" stay on whatever address the page was opened on. There are no separate ports or `NEW_UI_*` / `VITE_NEW_UI_URL` /
`VITE_OLD_UI_URL` settings any more.

Other scripts (in `client/`): `npm run build` (type check + build of both entries), `npm run typecheck`, `npm run lint`,
`npm test`, `npm run generate:world-map`.

## Deploying (Vercel, Root Directory = `client`)

One build, one output, both UIs:

- `npm run build` in `client/` builds the panel and this UI together (two HTML entries). Nothing outside `client/` is read, so
  the "Include source files outside of the Root Directory" project setting is not needed.
- Files are requested as `/panel-assets/...` for both UIs; the website already forwards `/panel-assets/*` to the deployment.
- `client/vercel.json` rewrites `/dashboard/price-intelligence` and everything below it to `/price-intelligence.html`
  (`scripts/vercel-output.mjs` does the same for the repo-root build). The prefix sits inside the panel's `/dashboard`
  root, which the website already forwards, so no website change is needed. Every other path still serves the panel.
  Keep `BASE` in `src/lib/paths.ts`, `NEW_UI_BASE` in `client/src/lib/newUiUrl.ts`, `PRICE_INTELLIGENCE_PATH` in
  `client/vite.config.ts` and these rewrites in step.
- It uses the real API (there is no mock switch any more). The panel's toggle is hidden unless
  `VITE_DISPLAY_UI_TOGGLE_BUTTON=true` is set for that build.

## Routes

All under `/dashboard/price-intelligence`:

| Route | Screen (Figma frame) |
|---|---|
| `/index` | Dashboard landing (Hero Visual, subscriptions, reports) |
| `/explore-products` | Price Analysis (filters, cards, premium locked cards) + Search Products panel |
| `/price-trends/:slug` | Product detail (chart, KPIs, insights) + Cost Breakdown view |
| `/compare` | Compare products (product picker dialog) |
| `/news` | Newsroom |
| `/live-disruption` | Market Disruptions (map / table, methodology modal) |
| `/my-workspace` | My Space (saved dashboards) |
| `/claight-agent` | Inrity AI chat |

The old panel's `/dashboard/pricetrend` redirects to Explore Products.

### Search Products panel

Clicking the search field in the Explore Products filter card opens the **Search Products** panel
(`src/components/explore/SearchProductsPanel.tsx`; content from the Figma frame "Search Products · Drawer", placement
and behaviour from the reference app). It is not an overlay: it takes the place of the page title, the filters and the
product grid, under the top bar. It closes with the red X beside the search field or with Esc, and closing discards
everything typed or chosen in it (the focus returns to the search field).

It is a five-step cascade, one choice per column: Industries → Sub categories → Products → Locations → Grade. Each
choice fills the next column and clears the ones after it; a list with a single option is chosen for you. Typing at
least 3 characters narrows every column to the products whose name matches (with per-row counts and the match count).
**View Result** is enabled once a product, location and grade are chosen and opens
`/price-trends/<slug>?location=<..>&grade=<..>`, which Price Trends reads to preselect both. Premium (locked) products
are listed but cannot be chosen. The columns stack on narrow screens (1, then 2, then 5 columns), as in the reference.

The data comes from three service functions that follow the reference app's `catalog/search`, `catalog/locations` and
`catalog/specs` calls (`searchCatalogue`, `listProductLocations`, `listProductGrades`); today they read the mock tree in
`src/data/catalogue.ts`.

### Market Disruptions (Live Disruption)

Built from the Figma frames "Frame 47 · Map", "Frame 47 · Table View (PR 2.0)" and "Methodology Modal · v3 (Minimal)".
The page (`src/pages/LiveDisruptionPage.tsx`) makes **one call**, `getDisruptionFeed()`, and renders what comes back
(`DisruptionFeed` in `src/data/disruptions.ts`):

| Part of the feed | Renders as | Component (`src/components/disruption/`) |
|---|---|---|
| `kpis` | the four headline tiles, with trend chips | `DisruptionKpis` (library `KpiCard`) |
| `facets` | the Severity and Type filter options | `DisruptionFilters` (library `SegmentedControl`) |
| `items` | pins on the map, or rows of the table | `DisruptionMap`, `DisruptionTable` (library `DataTable`) |
| `methodology` | the Impact Assessment dialog | `MethodologyDialog` (library `Dialog`) |

Nothing on the page is placed by hand. A pin is positioned from the event's `[longitude, latitude]`
(`projectLonLat` in `src/data/worldMap.ts`), the region bubbles ("Europe (4)") are counted from the events being shown,
the card's duration bar comes from `startedAt` and `daysLeft`, and the table columns are one list in
`DisruptionTable.tsx`. Adding a severity, a KPI, a methodology factor or a column does not need a change to the layout.
Filtering (`filterDisruptions`) runs in the browser, so the KPIs keep describing the whole market while the filters
narrow the map and table. When the API exists, return a `DisruptionFeed` from `http.get` in `getDisruptionFeed` (see
`Disruption` in `src/data/content.ts` for the fields an event needs).

The land outline is Natural Earth 110m, drawn once into `src/data/worldMap.generated.ts` by
`client/scripts/generate-world-map.mjs` (run `npm i --no-save d3-geo topojson-client world-atlas`, then `npm run generate:world-map` in `client/`). It ships as a
plain SVG path, so there is no map library at runtime.

## Data

Screens read from `src/services/`. Those wired to the API (dashboard, explore, price trend, saved graphs, graph builder,
account) always call it; there is no mock switch. The few functions without an API yet (insights, disruptions, stories,
news, workspaces, chat threads, reports) still return mock data from `src/data/`. The HTTP client (`src/lib/http.ts`) uses the old
panel's session cookies and `x-auth-token`, renews an expired session once, and sends the user
to `/account/login` if that fails.

Wired so far:
- Current user (`GET /v1/user-panel/profile`) -> header, account menu, Inrity AI greeting.
- Account screens (`src/pages/account/`, services in `src/services/account.ts`), opened from the account menu: Profile
  (`/account/profile`), Change Password (`/account/change-password`) and Manage Subscription
  (`/account/manage-subscription`). Same API calls as the old panel's pages. Help Center still opens the old panel.

Still mock: insights, disruptions, stories, news, workspaces, chat threads, reports. To wire one, replace its body with an
`http` call (`src/lib/http.ts`, axios) and keep the signature.

## Switching between UIs

The old panel (`client/`) has a **Try New Dashboard** button in its top bar; this app has **Switch to Old Version**
in its top bar. Each opens the matching route on the other app and writes `localStorage["pi-ui-version"]`
(`new` / `old`).

- The old panel only shows its **Try New Dashboard** toggle when `VITE_DISPLAY_UI_TOGGLE_BUTTON=true` is set in
  `client/.env.development` (or the `.env*` file used for a build). Anything else, including unset, hides it. Vite only
  exposes `VITE_`-prefixed variables to the browser and reads them at start, so restart the dev server after changing
  it. This app's own **Switch to Old Version** toggle is not affected, so nobody gets stuck on the new UI.
- Both UIs are served from one origin, so the links between them are relative (no `VITE_NEW_UI_URL` / `VITE_OLD_UI_URL`).
- New-UI route to old-panel route: `/index` → `/dashboard/index`, `/price-trends/<slug>` →
  `/price-trend-dashboard/<slug>`, every other screen → `/dashboard/pricetrend`.
- Panel route to new-UI route (built in `client/src/lib/newUiUrl.ts`): `/dashboard/index` →
  `/dashboard/price-intelligence/index`, `/price-trend-dashboard/<slug>` → `/dashboard/price-intelligence/price-trends/<slug>`,
  every other panel screen → `/dashboard/price-intelligence/explore-products`.
- Because the new UI has its own URL prefix, the two UIs never fight over a path: in production Vercel decides by
  prefix (see Deploying), and no cookie or gateway rule is needed. This app still redirects the panel's old paths to its
  own screens, which only matters if someone opens them on this app's dev server directly.

## Known gaps

- The Live Disruption map is a flat world map with pan and zoom, not a tile map: no street or country detail, and no
  clustering beyond the per-region bubbles.
- Premium/locked state, Pro plan upsell, Export, Save to My Workspace and Add to Dashboard are UI-only.
- Module Federation (`@module-federation/vite`) is not configured: the app runs inside the client build.
