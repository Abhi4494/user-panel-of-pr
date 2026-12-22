import type { Config } from "tailwindcss";

/**
 * Tailwind CSS preset for @procure-resource/ui — Procurement Analytics brand kit.
 * Verified against the Figma "Shared UI" brand kit (2026-06-21).
 *
 * Usage in consuming repos:
 * ```ts
 * import { procureResourcePreset } from "@procure-resource/ui/tailwind-preset";
 * export default {
 *   presets: [procureResourcePreset],
 *   content: ["./src/**\/*.{ts,tsx}", "./node_modules/@procure-resource/ui/dist/**\/*.js"],
 * } satisfies Config;
 * ```
 *
 * Consumers must also import the token stylesheet once:
 *   import "@procure-resource/ui/styles.css";
 */
export const procureResourcePreset: Partial<Config> = {
  darkMode: ["class", ".dark"],
  theme: {
    container: { center: true, padding: "2rem", screens: { "2xl": "1400px" } },
    extend: {
      colors: {
        /* ── shadcn semantic bridge (mapped to brand via CSS vars) ── */
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
        secondary: { DEFAULT: "hsl(var(--secondary))", foreground: "hsl(var(--secondary-foreground))" },
        destructive: { DEFAULT: "hsl(var(--destructive))", foreground: "hsl(var(--destructive-foreground))" },
        muted: { DEFAULT: "hsl(var(--muted))", foreground: "hsl(var(--muted-foreground))" },
        accent: { DEFAULT: "hsl(var(--accent))", foreground: "hsl(var(--accent-foreground))" },
        popover: { DEFAULT: "hsl(var(--popover))", foreground: "hsl(var(--popover-foreground))" },
        card: { DEFAULT: "hsl(var(--card))", foreground: "hsl(var(--card-foreground))" },

        /* ── raw brand tokens (canonical, hex) ── */
        brand: {
          DEFAULT: "#7847DC",
          hover: "#6339C2",
          pressed: "#4E2B9C",
          subtle: "#EEE7FC",
          deep: "#5B2FB8",
        },
        header: { deep: "#2D1B5E", mid: "#4A1D8F", light: "#6B2FB8" },
        canvas: "#F5F6FA",
        surface: { DEFAULT: "#FFFFFF", muted: "#F9FAFB" },
        divider: "#E5E7EB",
        strong: "#D1D5DB",
        ink: { DEFAULT: "#111827", muted: "#6B7280", placeholder: "#9CA3AF" },
        success: { DEFAULT: "#10B981", subtle: "#D1FAE5" },
        warning: { DEFAULT: "#F59E0B", subtle: "#FEF3C7" },
        error: { DEFAULT: "#EF4444", subtle: "#FEE2E2" },
        info: { DEFAULT: "#3B82F6", subtle: "#DBEAFE" },
        cat: {
          "1": "#7847DC", "2": "#9062E8", "3": "#D946EF", "4": "#D94F8C",
          "5": "#8B3A62", "6": "#E8864E", "7": "#D4B02D", "8": "#7FA650",
          "9": "#3E8275", "10": "#14B8A6", "11": "#06B6D4", "12": "#3B82F6",
        },
      },
      /* shadcn radius model (matches procure360 --radius: 0.5rem) */
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xl: "calc(var(--radius) + 4px)",
      },
      fontFamily: {
        sans: ['"Inter"', "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      /* No custom numeric font scale — use standard Tailwind sizes (text-xs/sm/base/lg…)
         everywhere, exactly as procure360 (client-approved) does. This is the single
         consistency contract for the whole library. */
      boxShadow: {
        "elev-0": "none",
        "elev-1": "0 1px 3px 0 rgba(0,0,0,0.06)",
        "elev-2": "0 4px 12px 0 rgba(0,0,0,0.10)",
        "elev-3": "0 12px 28px 0 rgba(0,0,0,0.14)",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "spin-slow": { to: { transform: "rotate(360deg)" } },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "spin-slow": "spin-slow 1s linear infinite",
      },
    },
  },
  plugins: [],
};

export default procureResourcePreset;
