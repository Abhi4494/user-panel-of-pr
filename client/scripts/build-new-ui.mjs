// Part of `npm run build` (runs after `vite build`): builds the re-branded UI and copies it into dist/new/, so the one
// Vercel project (Root Directory = client) serves both UIs.
//   panel   dist/                       (assets requested as /panel-assets/...)
//   new UI  dist/new/                   (assets requested as /panel-assets/new/..., see client/vercel.json)
// The new UI runs on its mock data (no VITE_USE_MOCK override: mock is its default).
import { cpSync, existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { clientDir, ensureNewUiReady, log, newUiDir, run } from './new-ui.mjs';

try {
  ensureNewUiReady({ clean: true });
  run('npm run build', newUiDir);

  const built = path.join(newUiDir, 'dist');
  if (!existsSync(path.join(built, 'index.html'))) throw new Error(`The new UI build produced no index.html in ${built}`);

  const target = path.join(clientDir, 'dist', 'new');
  rmSync(target, { recursive: true, force: true });
  cpSync(built, target, { recursive: true });
  log(`new UI copied to ${path.relative(clientDir, target)}/`);
} catch (error) {
  console.error(`\n[new-ui] ${error instanceof Error ? error.message : error}`);
  process.exit(1);
}
