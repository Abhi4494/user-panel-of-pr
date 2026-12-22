import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

/**
 * Test settings. Deliberately separate from `vite.config.ts` (that one needs the dev API proxy settings and is for the app itself).
 * Tests cover plain logic (no DOM), so the default Node environment is used. The aliases must match `vite.config.ts` / tsconfig.
 */
export default defineConfig({
  resolve: {
    alias: [
      { find: '@procure-resource/ui', replacement: fileURLToPath(new URL('./src/shared-ui/index.ts', import.meta.url)) },
      { find: '@', replacement: fileURLToPath(new URL('./src', import.meta.url)) },
    ],
  },
  test: { include: ['src/**/*.test.ts'] },
});
