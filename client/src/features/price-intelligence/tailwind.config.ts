import type { Config } from "tailwindcss";
import { procureResourcePreset } from "../../shared-ui/tailwind-preset";

/**
 * Legacy-format Tailwind config of the re-branded UI, loaded by `@config` in ./index.css (Tailwind v4 reads the sources
 * from the `@source` lines there, so there is no `content` list). The shared library's brand tokens come from its preset.
 */
export default {
  presets: [procureResourcePreset],
  theme: {
    extend: {
      colors: {
        // Re-Branding (Figma) accents that sit on top of the shared brand tokens.
        lavender: { DEFAULT: "#F3EEFD", strong: "#E7DDFB" },
        inrity: { from: "#7847DC", to: "#3B5BDB" },
      },
      boxShadow: {
        // Renders as a white halo, exactly as it always did: under Tailwind v3 `shadow-card` was ambiguous with the preset's
        // `card` colour (white), which won. The intended soft grey value was "0 1px 2px rgba(17,24,39,0.04), 0 1px 3px rgba(17,24,39,0.06)".
        card: "0 1px 2px #fff, 0 1px 3px #fff",
        pop: "0 12px 32px rgba(45,27,94,0.18)",
      },
    },
  },
} satisfies Config;
