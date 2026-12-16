import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

/**
 * In production the new UI is built by `client/scripts/build-new-ui.mjs`, copied into `client/dist/new/` and served from
 * the same Vercel deployment as the panel. Its files are requested as `/panel-assets/new/...` because the website already
 * forwards `/panel-assets/*` to that deployment (and `client/vercel.json` maps it onto `dist/new/`).
 * In dev it uses the same base: the panel's dev server (client/vite.config.ts) proxies `/panel-assets/new/*` and the
 * `/dashboard/price-intelligence/*` pages to this server, so both UIs are opened on ONE origin (the panel or the website).
 */
export const PROD_BASE = "/panel-assets/new/";

// Standalone app: it owns the whole page, so it may load the library stylesheet (tokens + preflight).
export default defineConfig(() => {
  const port = Number(process.env.NEW_UI_PORT ?? 5174);
  return {
  base: PROD_BASE,
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    // The library copy lives in ./procure-resource-ui and has its own node_modules (it is built from there).
    // Force a single copy of React / Recharts so hooks and contexts are shared with the library bundle.
    dedupe: ["react", "react-dom", "recharts"],
  },
  // strictPort: the panel's dev server proxies to this exact port, so fail loudly instead of drifting to another one.
  // HMR's websocket connects straight here, not through the proxy.
  server: { port, strictPort: true, hmr: { host: "localhost", clientPort: port } },
  };
});
