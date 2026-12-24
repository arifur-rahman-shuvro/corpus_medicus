// Serves dist/ under the deployment base path for end-to-end tests, like GitHub Pages does.
// (`astro preview` can detach into the background, which a test runner cannot follow.)
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const base = '/corpus_medicus/';
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.glb': 'model/gltf-binary', '.wasm': 'application/wasm', '.txt': 'text/plain; charset=utf-8' };

createServer(async (req, res) => {
  const { pathname } = new URL(req.url ?? '/', 'http://localhost');
  if (!pathname.startsWith(base)) return res.writeHead(404).end();
  const rest = normalize(`/${pathname.slice(base.length)}`);
  const file = join('dist', rest.endsWith('/') ? `${rest}index.html` : rest);
  try {
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
  } catch {
    res.writeHead(404, { 'content-type': types['.html'] }).end(await readFile('dist/404.html'));
  }
}).listen(Number(process.env['PORT'] ?? 4321));
