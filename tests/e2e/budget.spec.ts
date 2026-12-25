import { expect, test } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** Every built page, so new ones are covered without editing this list. */
const pages = (dir: string, under = ''): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path, `${under}${name}/`);
    return name === 'index.html' ? [under] : [];
  });

const gzipped = (file: string): number => gzipSync(readFileSync(join('dist', file))).length;
const kb = (bytes: number): number => Math.round(bytes / 102.4) / 10;

/** Budgets from docs/design/DESIGN_SYSTEM.md. */
const budget = { js: 100 * 1024, css: 40 * 1024, firstVisit: 500 * 1024, shift: 0.1 };

/** What the service worker downloads behind the first page. */
const precached = (): string[] => [...readFileSync('dist/sw.js', 'utf8').matchAll(/url:"\/corpus_medicus\/([^"]*)"/g)].map((m) => m[1]!);

test('every page stays within its script, style, first-visit and layout-shift budgets', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone', 'the same files at every width');
  test.setTimeout(240_000);
  // On a local server everything arrives before the first paint and nothing can be seen to jump.
  const network = await page.context().newCDPSession(page);
  await network.send('Network.enable');
  await network.send('Network.setCacheDisabled', { cacheDisabled: true });
  await network.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 200_000, uploadThroughput: 90_000 });
  await page.addInitScript(() => {
    const win = window as unknown as { shifted: number };
    win.shifted = 0;
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
        if (!entry.hadRecentInput) win.shifted += entry.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });
  const background = precached();
  expect(background.length).toBeGreaterThan(20);

  const results: Record<string, { js: number; css: number; firstVisit: number; shift: number }> = {};
  for (const path of pages('dist')) {
    const files = new Set<string>();
    const count = (response: import('@playwright/test').Response) => {
      const rest = new URL(response.url()).pathname.replace('/corpus_medicus/', '');
      if (response.url().startsWith('http://localhost')) files.add(rest === '' || rest.endsWith('/') ? `${rest}index.html` : rest);
    };
    page.on('response', count);
    await page.goto(`/corpus_medicus/${path}`);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await page.waitForLoadState('networkidle');
    page.off('response', count);
    const sum = (list: string[]) => list.reduce((total, file) => total + gzipped(file), 0);
    results[path || '/'] = {
      js: sum([...files].filter((f) => f.endsWith('.js'))),
      css: sum([...files].filter((f) => f.endsWith('.css'))),
      firstVisit: sum([...new Set([...files, ...background])]),
      shift: await page.evaluate(() => (window as unknown as { shifted: number }).shifted),
    };
  }
  console.log(Object.entries(results).map(([p, r]) => `${p} js ${kb(r.js)} css ${kb(r.css)} first visit ${kb(r.firstVisit)} KB, shift ${r.shift.toFixed(3)}`).join('\n'));
  for (const [path, r] of Object.entries(results)) {
    expect.soft(r.js, `${path} script`).toBeLessThanOrEqual(budget.js);
    expect.soft(r.css, `${path} style`).toBeLessThanOrEqual(budget.css);
    expect.soft(r.firstVisit, `${path} first visit`).toBeLessThanOrEqual(budget.firstVisit);
    expect.soft(r.shift, `${path} layout shift`).toBeLessThanOrEqual(budget.shift);
  }
});
