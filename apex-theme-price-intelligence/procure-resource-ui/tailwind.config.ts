import type { Config } from "tailwindcss";
import { procureResourcePreset } from "./src/tailwind-preset";

const config: Config = {
  presets: [procureResourcePreset],
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  prefix: "",
  plugins: [],
};

export default config;
