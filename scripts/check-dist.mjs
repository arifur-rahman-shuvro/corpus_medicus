// Checks the built site: internal links, self-contained assets, CSP compatibility and size budgets.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const dist = 'dist';
const base = '/corpus_medicus/';
// The script budget is per page, so tests/e2e/budget.spec.ts measures what each page really downloads.
const limits = { '.css': 40 * 1024 };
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
  // Inline code is allowed only when its hash is listed in the page's policy.
  const policy = html.match(/http-equiv="content-security-policy" content="([^"]*)"/i)?.[1];
  if (!policy) errors.push(`${name}: no Content Security Policy`);
  if (/'unsafe-(inline|eval)'/.test(policy ?? '')) errors.push(`${name}: policy allows unsafe code`);
  for (const [, tag, attributes, body] of html.matchAll(/<(script|style)(\s[^>]*)?>([\s\S]*?)<\/\1>/gi)) {
    if (/\ssrc=/.test(attributes ?? '')) continue;
    const hash = createHash('sha256').update(body).digest('base64');
    if (!policy?.includes(`sha256-${hash}`)) errors.push(`${name}: inline ${tag} without a policy hash`);
  }
  if (/<[^>]+\sstyle="/i.test(html)) errors.push(`${name}: style attribute`);
  // A plain link may cite an outside source; anything the page loads must still be our own.
  const loaded = html.replace(/<a\s[^>]*?href="https:\/\/[^"]*"[^>]*>/g, '<a>');
  for (const [, url] of loaded.matchAll(/\s(?:href|src)="([^"]*)"/g)) {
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
