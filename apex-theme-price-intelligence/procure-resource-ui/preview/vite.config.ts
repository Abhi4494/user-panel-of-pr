import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";
import tailwindcss from "tailwindcss";
import autoprefixer from "autoprefixer";

// Standalone preview app (kitchen-sink) for eyeballing the component library.
// Not part of the published package — dev/QA only.
export default defineConfig({
  root: resolve(__dirname),
  plugins: [react()],
  resolve: { alias: { "@": resolve(__dirname, "../src") } },
  css: {
    postcss: {
      plugins: [
        tailwindcss({ config: resolve(__dirname, "../tailwind.config.ts") }),
        autoprefixer(),
      ],
    },
  },
  // usePolling: Windows/Docker bind mounts don't deliver inotify events to the container.
  server: { host: true, port: 5199, strictPort: true, watch: { usePolling: true, interval: 300 } },
});
