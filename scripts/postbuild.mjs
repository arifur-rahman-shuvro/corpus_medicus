// Runs after `astro build`: search index, then download manifests, then the service worker (ADR-005).
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import * as pagefind from 'pagefind';
import { generateSW } from 'workbox-build';

const dist = 'dist';
const base = '/corpus_medicus/';
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
const fail = (errors) => {
  if (errors?.length) throw new Error(errors.join('\n'));
};

// 1. Search index. Only pages marked data-pagefind-body are indexed.
const { index, errors } = await pagefind.createIndex({});
fail(errors);
fail((await index.addDirectory({ path: dist })).errors);
fail((await index.writeFiles({ outputPath: join(dist, 'pagefind') })).errors);
await pagefind.close();
// The ready-made interfaces are not used, so they are not shipped.
for (const name of readdirSync(join(dist, 'pagefind'))) {
  if (/ui|component|highlight|playground/i.test(name)) rmSync(join(dist, 'pagefind', name), { recursive: true });
}

// 2. Downloads: one scope per page that declares itself, plus one per subject.
const toFile = (url) => join(dist, url.slice(base.length), url.endsWith('/') ? 'index.html' : '');
const entry = (url) => {
  const body = readFileSync(toFile(url));
  return { url, hash: createHash('sha256').update(body).digest('hex'), bytes: body.length };
};
/** The page and every local file it needs, so a downloaded page still works after an update. */
function filesFor(page) {
  const seen = new Set([page]);
  const queue = [page];
  while (queue.length) {
    const url = queue.shift();
    const text = readFileSync(toFile(url), 'utf8');
    const found = url.endsWith('.js')
      ? [...text.matchAll(/(?:from|import)\s*\(?\s*["'`]\.\/([\w.-]+\.js)["'`]/g)].map((m) => `${base}_astro/${m[1]}`)
      : [...text.matchAll(/(?:href|src|component-url|renderer-url|before-hydration-url|data-offline-file)="([^"#?]+\.(?:js|css|svg|png|webp|jpg|glb))"/g)].map((m) => m[1]);
    for (const next of found) {
      if (next.startsWith(base) && !seen.has(next)) {
        seen.add(next);
        if (/\.(js)$/.test(next)) queue.push(next);
      }
    }
  }
  return [...seen].sort().map(entry);
}
const scope = (id, title, files) => ({
  id,
  title,
  files,
  bytes: files.reduce((sum, f) => sum + f.bytes, 0),
  version: createHash('sha256').update(files.map((f) => f.hash).join()).digest('hex').slice(0, 16),
});
const scopes = [];
const subjects = new Map();
for (const file of walk(dist).filter((f) => f.endsWith('index.html'))) {
  const html = readFileSync(file, 'utf8');
  const found = html.match(/data-download="([^"]+)" data-title="([^"]+)" data-subject="([^"]*)"/);
  if (!found) continue;
  const [, id, title, subject] = found;
  const files = filesFor(`${base}${relative(dist, file).replace(/index\.html$/, '').replaceAll('\\', '/')}`);
  scopes.push(scope(id, title, files));
  if (subject) subjects.set(subject, [...(subjects.get(subject) ?? []), ...files]);
}
for (const [name, files] of subjects) {
  const unique = [...new Map(files.map((f) => [f.url, f])).values()];
  scopes.push(scope(`subject.${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, `Subject: ${name}`, unique));
}
writeFileSync(join(dist, 'downloads.json'), JSON.stringify({ scopes }));

// 3. Service worker.
const indexBytes = walk(join(dist, 'pagefind')).reduce((sum, f) => sum + statSync(f).size, 0);
if (indexBytes > 5 * 1024 * 1024) throw new Error('Search index is over 5 MB: split it into per-subject downloads first.');
const sw = await generateSW({
  globDirectory: dist,
  swDest: join(dist, 'sw.js'),
  // Lessons are cached when visited or downloaded, so they are left out here.
  globPatterns: [
    '{index,404}.html',
    '{offline,search,settings,about,my-learning,subjects,revision,atlas,science-lab,clinical-lab,arena,graph,studio}/index.html',
    '_astro/**/*.{js,css}',
    'pagefind/**/*',
    'icons/*.png',
    '{theme.js,favicon.svg,manifest.webmanifest,downloads.json,search-terms.json}',
  ],
  // The 3D and map code is large: cached on first use or with a download, not on install.
  globIgnores: ['_astro/Model3D*', '_astro/GraphMap*'],
  modifyURLPrefix: { '': base },
  cacheId: 'cm',
  inlineWorkboxRuntime: true,
  sourcemap: false,
  cleanupOutdatedCaches: true,
  // A new version waits until the learner accepts it.
  skipWaiting: false,
  clientsClaim: true,
  ignoreURLParametersMatching: [/^ts$/],
  runtimeCaching: [
    {
      urlPattern: ({ request }) => request.mode === 'navigate',
      handler: 'NetworkFirst',
      options: {
        cacheName: 'cm-pages',
        networkTimeoutSeconds: 3,
        expiration: { maxEntries: 60 },
        // Offline and not visited: a download, a precached page, or the offline page.
        plugins: [{
          handlerDidError: async ({ request }) =>
            (await caches.match(request, { ignoreSearch: true })) ??
            // Precache keys are file names with a revision query.
            caches.match(new URL('offline/index.html', self.registration.scope).href, { ignoreSearch: true }),
        }],
      },
    },
    {
      urlPattern: ({ url, sameOrigin }) => sameOrigin && /\/(_astro|images|models)\//.test(url.pathname),
      handler: 'CacheFirst',
      options: {
        cacheName: 'cm-assets',
        expiration: { maxEntries: 120 },
        plugins: [{ handlerDidError: async ({ request }) => caches.match(request) }],
      },
    },
  ],
});
console.log(`Search index ${indexBytes} bytes; ${scopes.length} download scope(s); ${sw.count} files precached (${sw.size} bytes).`);
if (sw.warnings.length) throw new Error(sw.warnings.join('\n'));
