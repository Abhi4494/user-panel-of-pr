// Shared by dev.mjs and build-new-ui.mjs: locates the re-branded UI (apex-theme-price-intelligence, a sibling of
// client/) and makes sure its packages are installed and its copy of @procure-resource/ui is built.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const clientDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const newUiDir = path.resolve(clientDir, '..', 'apex-theme-price-intelligence');
const libDir = path.join(newUiDir, 'procure-resource-ui');

export function log(message) {
  console.log(`[new-ui] ${message}`);
}

/** Runs a command to completion in `cwd` (output shown) and throws if it fails. */
export function run(command, cwd, env = {}) {
  log(`${command}   (in ${path.relative(clientDir, cwd) || '.'})`);
  const result = spawnSync(command, { cwd, stdio: 'inherit', shell: true, env: { ...process.env, ...env } });
  if (result.status !== 0) throw new Error(`"${command}" failed in ${cwd}`);
}

export function assertNewUiPresent() {
  if (existsSync(path.join(newUiDir, 'package.json'))) return;
  throw new Error(
    `The new UI folder was not found at ${newUiDir}.\n` +
      'On Vercel (Root Directory = client) turn on "Include source files outside of the Root Directory in the Build Step" ' +
      'under Project Settings > General, so the build can read ../apex-theme-price-intelligence.',
  );
}

/**
 * Installs and builds whatever is missing, so a fresh checkout works with one command.
 * `clean` uses `npm ci` (exact lockfile versions) for CI/Vercel builds.
 * Delete `apex-theme-price-intelligence/procure-resource-ui/dist` (or its node_modules) to force a rebuild of the library.
 */
export function ensureNewUiReady({ clean = false } = {}) {
  assertNewUiPresent();
  const install = (dir) => run(clean && existsSync(path.join(dir, 'package-lock.json')) ? 'npm ci --no-audit --no-fund' : 'npm install --no-audit --no-fund', dir);

  if (!existsSync(path.join(libDir, 'node_modules'))) install(libDir);
  if (!existsSync(path.join(libDir, 'dist', 'index.js'))) run('npm run build', libDir);
  if (!existsSync(path.join(newUiDir, 'node_modules'))) install(newUiDir);
}
