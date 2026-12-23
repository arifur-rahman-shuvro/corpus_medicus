import { expect, test } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Every built page, so new ones are covered without editing this list. */
const pages = (dir: string, under = ''): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path, `${under}${name}/`);
    return name === 'index.html' ? [under] : [];
  });

/** Gzipped kilobytes of JavaScript each page downloads on load. Study pages use the database, reading pages included. */
const limit = 100 * 1024;

test('every page stays within its JavaScript budget', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the same files at every width');
  test.setTimeout(120_000);
  const sizes: Record<string, number> = {};
  for (const path of pages('dist')) {
    const bodies: Promise<number>[] = [];
    const count = (response: import('@playwright/test').Response) => {
      if (response.url().endsWith('.js')) bodies.push(response.body().then((b) => gzipSync(b).length));
    };
    page.on('response', count);
    await page.goto(`/corpus_medicus/${path}`);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await page.waitForLoadState('networkidle');
    page.off('response', count);
    sizes[path || '/'] = (await Promise.all(bodies)).reduce((a, b) => a + b, 0);
  }
  console.log(Object.entries(sizes).map(([p, s]) => `${p} ${Math.round(s / 102.4) / 10} KB`).join('\n'));
  for (const [path, size] of Object.entries(sizes)) expect(size, path).toBeLessThanOrEqual(limit);
});
