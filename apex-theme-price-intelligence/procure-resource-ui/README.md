# @procure-resource/ui

Shared React + TypeScript component library for the 360 ProcureResource platform. Built with shadcn/ui patterns, Tailwind CSS and Radix UI primitives.

## Role in the platform

This is the platform's shared UI primitives package. It is consumed by the host (`procure-resource-platform-web`) and every service web app (for example `procure-resource-trade-intelligence-web`) so the platform looks consistent. It is a primitives-only library: it contains no auth, permissions, routing or data-fetching logic. Those live in each consumer app. (Some design docs describe an "auth SDK" with `useAuth` / `usePermissions` / `<Gate>`; none of that exists here. See [01 - Authentication](../docs/integration/01-authentication.md) §4.)

> Building a service web app that consumes this library? See the integration guide: [`../docs/integration/README.md`](../docs/integration/README.md), especially [04 - Frontend Service Integration](../docs/integration/04-frontend-service-integration.md) §3.

## How consumers get it

- **Images (CI and `scripts/rebuild-on-staging.sh`)** build with `CI_BUILD=true`. The consumer's Dockerfile clones this repo's `develop` branch, runs `npm install && npm run build && npm pack`, and installs the tarball. A change here reaches a service only after it is merged to `develop` and that service is rebuilt.
- **Local `npm install`** in a consumer resolves the package through that consumer's `.npmrc` (Verdaccio on `localhost:4873`).

`dist/` is gitignored and is never committed.

### Peer dependencies

From `package.json`:

| Package | Range | Needed for |
|---|---|---|
| `react`, `react-dom` | `^18.0.0 \|\| ^19.0.0` | everything |
| `ag-grid-community`, `ag-grid-react` | `^33.0.0` (optional) | `DataTable` |
| `recharts` | `^2.15.0` (optional) | the chart components |

The build emits one ES module per source file (`preserveModules`), so a consumer that never imports `DataTable` or a chart never pulls in AG Grid or Recharts.

## Setup

### 1. Tailwind preset (every consumer)

```ts
import type { Config } from "tailwindcss";
import { procureResourcePreset } from "@procure-resource/ui/tailwind-preset";

export default {
  presets: [procureResourcePreset],
  content: [
    "./src/**/*.{ts,tsx}",
    "./node_modules/@procure-resource/ui/dist/**/*.js",
  ],
} satisfies Config;
```

The preset is a build-time input. It maps Tailwind colors to CSS variables (`--primary`, `--border`, `--background`, ...) and emits nothing global.

### 2. CSS variables: host only

**Only the host (`platform-web`) puts tokens on `:root`.** It defines them in its own `src/index.css`. A service micro-frontend reads the host's variables and must not define its own.

A service MFE must NOT:

- import `@procure-resource/ui/styles.css`
- define `:root`, `html` or `body` rules, or ship Tailwind preflight

Instead it sets `important: '.<service>-mfe'` and `corePlugins: { preflight: false }` in its Tailwind config and scopes its own stylesheet under `.<service>-mfe`. Re-importing the library CSS from a remote injects a second preflight and a second `:root` token block into the shell `<head>`, which resets the host chrome. See the workspace rule `.claude/rules/mfe-chrome-and-css-isolation.md`.

### 3. `./styles.css`

The package exports `./styles.css` (built to `dist/ui.css`). It contains Tailwind `base` (preflight), `components` and `utilities`, the brand tokens and the shadcn HSL bridge on `:root`, a `body` rule (background, foreground, Inter font stack) and the `.pr-datatable` AG Grid header style. Because it is global, only a standalone app that owns the whole page may load it. Inter itself is provided by the consuming app.

## Usage

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent } from "@procure-resource/ui";

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello World</CardTitle>
      </CardHeader>
      <CardContent>
        <Button variant="default">Click me</Button>
      </CardContent>
    </Card>
  );
}
```

## Exports

Everything below is exported from `src/index.ts`. Anything not listed there is internal.

**Utilities:** `cn`, `formatDate`

**Primitives:**
- `Button`, `buttonVariants`; `Badge`, `badgeVariants`; `Input`; `Label`
- `Card`, `CardHeader`, `CardFooter`, `CardTitle`, `CardDescription`, `CardContent`
- `Select`, `SelectGroup`, `SelectValue`, `SelectTrigger`, `SelectContent`, `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`
- `Separator`, `Skeleton`, `Combobox`
- `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipProvider`
- `Table`, `TableHeader`, `TableBody`, `TableFooter`, `TableHead`, `TableRow`, `TableCell`, `TableCaption`
- `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`
- `Dialog`, `DialogPortal`, `DialogOverlay`, `DialogClose`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`
- `DropdownMenu` and its parts (`Trigger`, `Content`, `Item`, `CheckboxItem`, `RadioItem`, `Label`, `Separator`, `Shortcut`, `Group`, `Portal`, `Sub`, `SubContent`, `SubTrigger`, `RadioGroup`)
- `Checkbox`, `RadioGroup`, `RadioGroupItem`, `Switch`
- `FormField`, `SettingsList`, `SettingsListItem`, `SegmentedControl`, `Pagination`
- `MultiSelect`, `SearchBox`, `FilterGroup`
- `DatePicker`, `DateRangePicker`, `TimePicker`, `MonthYearRangePicker`

**Data display:** `DataTable` (AG Grid), `KpiCard`, `StatCard`, `MetricPanelHeader`, `PeriodToggle`

**Layout:** `PageHeader`, `Section`, `ServiceTabBar`

**Feedback:** `EmptyState`, `Loading`, `ErrorBoundary`, `PageLoader`

**Charts (Recharts):** `BarChart`, `LineChart`, `AreaChart`, `DonutChart`, `Sparkline`, plus the palettes `chartColors`, `chartColorsCool`, `chartSequential`

**Service subscription (presentational, consumer supplies data):** `ServiceSubscriptionEditor`, `ScopeRowsEditor`, `newScopeRow`, `PageAccessGrid`, `AiModelPicker`

**Domain:** `CategoryBadge`, `TrendIndicator`, `CommodityCard`, `InrityLogo`

Matching `*Props` and data types are exported next to each component (for example `DataTableColumn`, `ScopeRow`, `ServiceSubscriptionValue`, `MonthYear`, `Granularity`).

The Tailwind preset is a separate entry: `@procure-resource/ui/tailwind-preset` exports `procureResourcePreset`.

## Development

```bash
npm install
npm run build       # tsc && vite build
npm run dev         # vite build --watch
npm run type-check  # tsc --noEmit
npm run lint        # tsc --noEmit
```

`preview/` holds a small Vite showcase app (`Showcase.tsx`) for looking at components. There is no npm script for
it: `npx vite --config preview/vite.config.ts` (port 5199).

## Start here

1. [Architecture](docs/architecture/procure-resource-ui-architecture-v1-2026-10-21.md): public API by family,
   tokens and the Tailwind preset, the stylesheet, how the host and the micro-frontends consume the library (no
   global CSS import, scoped `important`), the build, how images build it from source, known gaps.
2. [docs/README.md](docs/README.md): how the docs folder works and the index of stories, one per component family
   or build concern.
3. [CLAUDE.md](CLAUDE.md): the repo rules (public API discipline, no application logic, Radix + CVA, ESM only, the
   version-bump rule).
4. Platform-wide guides:
   - [MFE chrome and CSS isolation rule](../.claude/rules/mfe-chrome-and-css-isolation.md): what every remote must do
     about chrome, CSS scoping and routing. It lives in the workspace `.claude/rules/`, not in a repo.
   - [Service Integration Standard](../procure-resource-infra/docs/done/INFRA-030-service-integration-standard-v1-2026-09-06.md)
     (infra repo): the definition of done for a service, web included.

## License

Private, internal use only.
