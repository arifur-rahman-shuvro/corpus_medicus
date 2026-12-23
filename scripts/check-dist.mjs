// Checks the built site: internal links, self-contained assets, CSP compatibility and size budgets.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = 'dist';
const base = '/corpus_medicus/';
const limits = { '.js': 100 * 1024, '.css': 40 * 1024 };
const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

const files = walk(dist);
const errors = [];
const toFile = (url) => {
  const rest = url.slice(base.length);
  return join(dist, rest === '' || rest.endsWith('/') ? `${rest}index.html` : rest);
};

for (const file of files.filter((f) => f.endsWith('.html'))) {
  const html = readFileSync(file, 'utf8');
  const name = relative(dist, file);
  if (/<script(?![^>]*\ssrc=)[^>]*>/i.test(html)) errors.push(`${name}: inline script`);
  if (/<style[\s>]|\sstyle="/i.test(html)) errors.push(`${name}: inline style`);
  if (!html.includes('Content-Security-Policy')) errors.push(`${name}: no Content Security Policy`);
  for (const [, url] of html.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
    if (url.startsWith('#')) continue;
    if (!url.startsWith(base)) errors.push(`${name}: link outside base path: ${url}`);
    else if (!existsSync(toFile(url.split(/[?#]/)[0]))) errors.push(`${name}: broken link: ${url}`);
  }
}

// Budgets are applied to the whole site, which is stricter than per page.
for (const [ext, limit] of Object.entries(limits)) {
  const total = files.filter((f) => f.endsWith(ext)).reduce((sum, f) => sum + gzipSync(readFileSync(f)).length, 0);
  console.log(`${ext} gzip total: ${total} bytes (limit ${limit})`);
  if (total > limit) errors.push(`${ext} over budget`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Checked ${files.length} files: no problems.`);
