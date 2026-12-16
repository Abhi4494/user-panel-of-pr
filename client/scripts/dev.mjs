// `npm run dev`: starts the user panel (this folder) and the re-branded UI (../apex-theme-price-intelligence) together.
//   panel   http://localhost:5173
//   new UI  http://localhost:5174/dashboard/price-intelligence/index   (port: NEW_UI_PORT, default 5174)
// Same-origin mode (this machine only, off by default): NEW_UI_SAME_ORIGIN=1 in client/.env.local serves the new UI through
// the panel's own address instead (http://localhost:5173/dashboard/price-intelligence/index, or via the website on :3000).
// The first run installs the new UI's packages and builds its copy of @procure-resource/ui. Use `npm run dev:panel`
// to start the panel alone. Ctrl+C stops both; if either one exits, the other is stopped too.
//
// The two apps link to each other ("Try New Dashboard" in the panel, "Switch to Old Version" in the new UI), so each must
// know the other's real address. This script works it out and passes it down, instead of letting them guess:
//   - Both ports are strict: a clash stops with an error instead of silently moving to another port.
//   - Panel behind the Next site (PANEL_BEHIND_NEXT=1, see vite.config.ts): the panel's Vite server only answers under
//     /panel-assets/, so a browser must reach the panel through the Next site (NEXT_SITE_URL, default http://localhost:3000).
//     Sending users straight to localhost:5173/<route> shows Vite's "public base URL of /panel-assets/" message.
//   - An explicit VITE_NEW_UI_URL / VITE_OLD_UI_URL (shell or .env files) always wins over what is worked out here.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { loadEnv } from 'vite';
import { clientDir, ensureNewUiReady, log, newUiDir } from './new-ui.mjs';

ensureNewUiReady();

const panelPort = process.env.PANEL_PORT ?? '5173';
// client/.env.local is not loaded into process.env by Node, so read it the way Vite does.
const clientEnv = loadEnv('development', clientDir, '');
// Same-origin mode (this machine only, NEW_UI_SAME_ORIGIN=1 in client/.env.local): the panel's Vite proxies the new UI, so
// both UIs are reached on one address and the links between them are relative. Both Vite configs read the flag themselves.
const sameOrigin = (process.env.NEW_UI_SAME_ORIGIN ?? clientEnv.NEW_UI_SAME_ORIGIN) === '1';
const newUiPort = process.env.NEW_UI_PORT ?? clientEnv.NEW_UI_PORT ?? '5174';
const behindNext = (process.env.PANEL_BEHIND_NEXT ?? clientEnv.PANEL_BEHIND_NEXT) === '1';
const nextSiteUrl = (process.env.NEXT_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');

/** The address a browser must use to reach each app. */
const panelOrigin = behindNext ? nextSiteUrl : `http://localhost:${panelPort}`;
const newUiOrigin = `http://localhost:${newUiPort}`;

const newUiUrlForPanel = process.env.VITE_NEW_UI_URL ?? clientEnv.VITE_NEW_UI_URL ?? newUiOrigin;
const oldUiUrlForNewUi = process.env.VITE_OLD_UI_URL ?? loadEnv('development', newUiDir, 'VITE_').VITE_OLD_UI_URL ?? (sameOrigin ? '' : panelOrigin);

const apps = [
  { name: 'panel ', color: '\x1b[36m', cwd: clientDir, args: ['--port', panelPort, '--strictPort'], env: { VITE_NEW_UI_URL: newUiUrlForPanel } },
  { name: 'new-ui', color: '\x1b[35m', cwd: newUiDir, args: [], env: { NEW_UI_PORT: newUiPort, VITE_OLD_UI_URL: oldUiUrlForNewUi } },
];

/** Each app's own Vite, run with this Node (no shell, so it stops cleanly on every OS). Vite does not export its bin, so use the path. */
function viteBin(cwd) {
  const bin = path.join(cwd, 'node_modules', 'vite', 'bin', 'vite.js');
  if (!existsSync(bin)) throw new Error(`Vite is not installed in ${cwd}. Run "npm install" there.`);
  return bin;
}

const children = [];
let stopping = false;

function stopAll(code) {
  if (stopping) return;
  stopping = true;
  for (const child of children) child.kill();
  setTimeout(() => process.exit(code), 300);
}

for (const { name, color, cwd, args, env } of apps) {
  const child = spawn(process.execPath, [viteBin(cwd), ...args], { cwd, env: { ...process.env, FORCE_COLOR: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  children.push(child);

  const prefix = `${color}[${name}]\x1b[0m `;
  for (const stream of [child.stdout, child.stderr]) {
    let pending = '';
    stream.on('data', (chunk) => {
      const lines = (pending + chunk).split(/\r?\n/);
      pending = lines.pop() ?? '';
      for (const line of lines) if (line.trim()) console.log(prefix + line);
    });
  }

  child.on('exit', (code) => {
    if (stopping) return;
    log(`${name.trim()} stopped (exit code ${code ?? 'signal'}), stopping the other app too.`);
    stopAll(code ?? 1);
  });
}

// Vite prints each app's real URL below (the panel moves to the next free port if 5173 is taken).
log(sameOrigin
  ? 'starting the panel and the new UI (same-origin mode: open /dashboard/price-intelligence/index on the panel or website address)'
  : `starting the panel and the new UI (open http://localhost:${newUiPort}/dashboard/price-intelligence/index for the new UI)`);
process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
