import type { Config } from "tailwindcss";
import { procureResourcePreset } from "@procure-resource/ui/tailwind-preset";

export default {
  presets: [procureResourcePreset],
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}",
    "./procure-resource-ui/dist/**/*.js",
  ],
  theme: {
    extend: {
      colors: {
        // Re-Branding (Figma) accents that sit on top of the shared brand tokens.
        lavender: { DEFAULT: "#F3EEFD", strong: "#E7DDFB" },
        inrity: { from: "#7847DC", to: "#3B5BDB" },
      },
      boxShadow: {
        card: "0 1px 2px rgba(17,24,39,0.04), 0 1px 3px rgba(17,24,39,0.06)",
        pop: "0 12px 32px rgba(45,27,94,0.18)",
      },
    },
  },
} satisfies Config;
