import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ["src"],
      outDir: "dist",
      rollupTypes: true,
    }),
  ],
  resolve: {
    alias: {
      "@": resolve(__dirname, "src"),
    },
  },
  build: {
    lib: {
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        "tailwind-preset": resolve(__dirname, "src/tailwind-preset.ts"),
      },
      formats: ["es"],
      fileName: (format, entryName) => `${entryName}.js`,
    },
    rollupOptions: {
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        /^@radix-ui\/.*/,
        /^ag-grid-community/,
        /^ag-grid-react/,
        "recharts",
      ],
      output: {
        // Emit one file per source module instead of one bundled index.js.
        // A consumer that imports only { PageLoader } then follows the barrel's
        // re-export to dist/components/feedback/PageLoader.js and never loads
        // dist/components/data-display/DataTable.js — so DataTable's (optional,
        // externalized) ag-grid import never enters a non-grid consumer's build
        // graph. This is what lets web build without ag-grid installed.
        preserveModules: true,
        preserveModulesRoot: "src",
        entryFileNames: "[name].js",
        // Keep the single stylesheet named dist/ui.css — the package "exports"
        // map points "./styles.css" -> "./dist/ui.css" and consumers rely on it.
        assetFileNames: (asset) => {
          const nm = asset.name ?? asset.names?.[0] ?? "";
          return nm.endsWith(".css") ? "ui.css" : "[name][extname]";
        },
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
    outDir: "dist",
    sourcemap: true,
    cssCodeSplit: false,
  },
});
