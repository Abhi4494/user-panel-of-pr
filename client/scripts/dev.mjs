// `npm run dev`: starts the user panel (this folder) and the re-branded UI (../apex-theme-price-intelligence) together.
//   panel   http://localhost:5173
//   new UI  internal dev server on NEW_UI_PORT (default 5174); open it through the panel's own address:
//           http://localhost:5173/dashboard/price-intelligence/index (or via the website, http://localhost:3000/...)
// The first run installs the new UI's packages and builds its copy of @procure-resource/ui. Use `npm run dev:panel`
// to start the panel alone. Ctrl+C stops both; if either one exits, the other is stopped too.
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { clientDir, ensureNewUiReady, log, newUiDir } from './new-ui.mjs';

ensureNewUiReady();

const newUiPort = process.env.NEW_UI_PORT ?? '5174';
const apps = [
  { name: 'panel ', color: '\x1b[36m', cwd: clientDir, env: {} },
  { name: 'new-ui', color: '\x1b[35m', cwd: newUiDir, env: { NEW_UI_PORT: newUiPort } },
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

for (const { name, color, cwd, env } of apps) {
  const child = spawn(process.execPath, [viteBin(cwd)], { cwd, env: { ...process.env, FORCE_COLOR: '1', ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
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
log(`starting the panel and the new UI (new UI is served through the panel: /dashboard/price-intelligence/index on the panel's own address)`);
process.on('SIGINT', () => stopAll(0));
process.on('SIGTERM', () => stopAll(0));
