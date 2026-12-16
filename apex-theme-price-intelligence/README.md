# apex-theme-price-intelligence

Re-branded Price Intelligence UI. It is the "new UI" a user reaches from the **Try New Dashboard** button in the
existing user panel, and it carries a matching **Switch to Old Version** toggle in its top bar.

Source of truth for the design: Figma file *Re - Branding* (page "Price Intellignece", section "Final FLow").
Where the Figma has no frame, the staging Price Intelligence app was used as the reference.

## Stack

Vite 7 · React 18 · TypeScript 5.9 · Tailwind 3.4 (with the `@procure-resource/ui` preset) · Radix + CVA via
`@procure-resource/ui` · Recharts · lucide-react · axios · react-router · Vitest · ESLint 9.

## Setup

`procure-resource-ui/` is a copy of the shared component library (from `C:\APEX 2.0\procure-resource-ui`, without
`.git` / `.github`). The app depends on it with `"@procure-resource/ui": "file:./procure-resource-ui"`, so the library
must be built once before the app:

```bash
npm run ui:build   # installs + builds ./procure-resource-ui (emits ./procure-resource-ui/dist)
npm install
npm run dev        # http://localhost:5174
```

Other scripts: `npm run build`, `npm run type-check`, `npm run lint`, `npm test`.

After changing the library, run `npm --prefix procure-resource-ui run build` again.

## Routes

All under `/dashboards/price-intelligence` (same root as staging):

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

Everything is mock data behind `src/services/priceIntelligence.ts`. To integrate the API, replace each function body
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
- This app also redirects those old paths (`/dashboard/index`, `/dashboard/pricetrend`,
  `/price-trend-dashboard/<slug>`) to its own screens. If both UIs are ever served from one origin, the host/gateway
  must choose which app answers an old path (for example from the `pi-ui-version` flag), otherwise those redirects
  would send a "Switch to Old Version" click straight back here.

## Known gaps

- The world map is a stylised dot grid (no map library in the agreed stack).
- Premium/locked state, Pro plan upsell, Export, Save to My Workspace and Add to Dashboard are UI-only.
- Module Federation (`@module-federation/vite`) is not configured: the app runs standalone.
