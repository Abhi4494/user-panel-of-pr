import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

/**
 * In production the new UI is built by `client/scripts/build-new-ui.mjs`, copied into `client/dist/new/` and served from
 * the same Vercel deployment as the panel. Its files are requested as `/panel-assets/new/...` because the website already
 * forwards `/panel-assets/*` to that deployment (and `client/vercel.json` maps it onto `dist/new/`).
 * In dev it runs at the root of its own dev server, unless NEW_UI_SAME_ORIGIN=1 is set in client/.env.local (this machine only,
 * off by default): then it uses the production base and the panel's dev server (client/vite.config.ts) proxies
 * `/panel-assets/new/*` and the `/dashboard/price-intelligence/*` pages to this server, so both UIs are opened on ONE origin
 * (the panel or the website) and the "Switch to Old Version" link stays on that origin.
 */
export const PROD_BASE = "/panel-assets/new/";

// Standalone app: it owns the whole page, so it may load the library stylesheet (tokens + preflight).
export default defineConfig(({ command, mode }) => {
  const port = Number(process.env.NEW_UI_PORT ?? 5174);
  // The API token is the old panel's (client/.env*): read it from there instead of keeping a second copy here.
  const panelEnv = loadEnv(mode, path.resolve(__dirname, "../client"), ["VITE_", "NEW_UI_"]);
  const sameOrigin = (process.env.NEW_UI_SAME_ORIGIN ?? panelEnv.NEW_UI_SAME_ORIGIN) === "1";
  const apiToken = process.env.VITE_API_AUTH_TOKEN ?? panelEnv.VITE_API_AUTH_TOKEN ?? "";
  return {
  base: command === "build" || sameOrigin ? PROD_BASE : "/",
  define: {
    "import.meta.env.VITE_API_AUTH_TOKEN": JSON.stringify(apiToken),
    // Same-origin mode: the old panel is on the address this page was opened on, so its links are relative (see src/lib/paths.ts).
    ...(sameOrigin ? { "import.meta.env.VITE_OLD_UI_URL": JSON.stringify("") } : {}),
  },
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    // The library copy lives in ./procure-resource-ui and has its own node_modules (it is built from there).
    // Force a single copy of React / Recharts so hooks and contexts are shared with the library bundle.
    dedupe: ["react", "react-dom", "recharts"],
  },
  // strictPort: the old panel links to this exact port in dev, so fail loudly instead of drifting to another one.
  // Same-origin mode: the page is opened on another port, so HMR's websocket must connect straight here.
  server: { port, strictPort: true, ...(sameOrigin ? { hmr: { host: "localhost", clientPort: port } } : {}) },
  };
});
