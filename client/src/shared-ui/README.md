# shared-ui (`@procure-resource/ui`)

The shared Procurement Analytics component library (React 18 + Radix + CVA + Tailwind), version 1.4.1, moved into the client
as **source**. It is imported as `@procure-resource/ui` (alias in `client/vite.config.ts`, `vitest.config.ts` and
`tsconfig.pi.json`), and its own files import each other as `@/shared-ui/...`.

- Only the re-branded Price Intelligence UI uses it (`../features/price-intelligence`). The old user panel does not.
- `styles.css` is global (`:root` tokens, base rules, `body`): it is imported by the Price Intelligence stylesheet only. Never import
  it from the old panel's entry.
- `tailwind-preset.ts` is the brand preset, registered in `features/price-intelligence/tailwind.config.ts`.
- It was copied from `C:\APEX 2.0\procure-resource-ui` (a published package there). This copy is converted to Tailwind 4 class
  names and edited here; it is no longer rebuilt from that repository. `DataTable` needs `ag-grid` (a dependency of `client`).
- Public API: every component is re-exported from `index.ts`.
