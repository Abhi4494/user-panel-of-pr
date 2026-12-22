// Builds .vercel/output (Vercel Build Output API v3) from client/dist so the API target
// comes from an env var per Vercel project (vercel.json rewrites cannot read env vars).
//   API_PROXY_TARGET  e.g. https://api.claight.net/procurement_resource_live   (no trailing slash)
// Unset -> the old API, so the existing project keeps working unchanged.
import { cpSync, rmSync, mkdirSync, writeFileSync, existsSync } from 'node:fs';

const target = (process.env.API_PROXY_TARGET || 'https://api.claight.net/procurement_resource_api').replace(/\/+$/, '');
if (!/^https?:\/\//.test(target)) throw new Error(`API_PROXY_TARGET must be an absolute URL, got: ${target}`);
if (!existsSync('client/dist/index.html')) throw new Error('client/dist missing - run the client build first');

rmSync('.vercel/output', { recursive: true, force: true });
mkdirSync('.vercel/output/static', { recursive: true });
cpSync('client/dist', '.vercel/output/static', { recursive: true });
// Vite base is /panel-assets/, so the same files must also exist under that prefix
// (replaces the old "/panel-assets/:path* -> /:path*" rewrite).
cpSync('client/dist', '.vercel/output/static/panel-assets', { recursive: true });

writeFileSync('.vercel/output/config.json', JSON.stringify({
  version: 3,
  routes: [
    { src: '^/api/(.*)$', dest: `${target}/api/$1` },
    { src: '^/uploaded-files/(.*)$', dest: `${target}/uploaded-files/$1` },
    { handle: 'filesystem' },
    // The re-branded Price Intelligence UI is the second entry of the client build (client/price-intelligence.html).
    { src: '^/dashboard/price-intelligence(/.*)?$', dest: '/price-intelligence.html' },
    { src: '^/(?!api/|uploaded-files/|panel-assets/).*$', dest: '/index.html' },
  ],
}, null, 2));
console.log(`vercel output ready; API proxy -> ${target}`);
