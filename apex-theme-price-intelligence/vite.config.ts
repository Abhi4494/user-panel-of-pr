import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// Standalone app: it owns the whole page, so it may load the library stylesheet (tokens + preflight).
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
    // The library copy lives in ./procure-resource-ui and has its own node_modules (it is built from there).
    // Force a single copy of React / Recharts so hooks and contexts are shared with the library bundle.
    dedupe: ["react", "react-dom", "recharts"],
  },
  server: { port: 5174 },
});
