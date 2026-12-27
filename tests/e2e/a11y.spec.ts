/** WCAG 2.2 checks that axe does not make, on every built page. */
import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { existsSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const walk = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));
// The build runs before these tests; the first test fails if it did not.
const pages = existsSync('dist')
  ? walk('dist').filter((f) => f.endsWith('index.html') && !f.includes('pagefind')).map((f) => f.slice('dist/'.length, -'index.html'.length)).sort()
  : [];

const visit = async (page: Page, path: string) => {
  await page.goto(`./${path}`);
  // Every island, the idle ones too: one arriving mid-walk moves the page under the test.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  // And what islands then read from the device.
  await expect(page.getByText('Loading…', { exact: true })).toHaveCount(0);
  await page.waitForLoadState('networkidle');
};
// Against the set width: a phone browser widens innerWidth to fit overflow, which would hide it.
const overflow = async (page: Page) => (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width;

test('there are built pages to check', () => expect(pages.length).toBeGreaterThan(20));

test.describe('narrow screen and large text', () => {
  // These set their own width, so once is enough.
  test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone'));
  test.use({ viewport: { width: 320, height: 640 } });

  for (const path of pages) {
    test(`/${path} reflows, spaces and enlarges its text`, async ({ page }) => {
      await visit(page, path);
      const axe = await new AxeBuilder({ page }).analyze();
      expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]!.target}`)).toEqual([]);
      expect(await overflow(page), 'at 320 px').toBeLessThanOrEqual(0);

      const small = await page.evaluate(() =>
        [...document.querySelectorAll('button, select, input, summary, textarea, a')].flatMap((e) => {
          // Links inside a sentence are exempt.
          if (!e.getBoundingClientRect().width || e.closest('p, .unseen, sup.cite, .cite') || e.matches('.skip, li:not(.links > li) > a')) return [];
          const box = e.matches('[type=checkbox], [type=radio]') ? (e.closest('label') ?? e).getBoundingClientRect() : e.getBoundingClientRect();
          return box.height < 43.5 || box.width < 23.5 ? [`${e.tagName} ${e.textContent!.trim()}`] : [];
        }),
      );
      expect(small, 'targets under 44 px high').toEqual([]);

      // WCAG 1.4.12 text spacing, then text twice the size.
      await page.evaluate(() => {
        for (const e of document.querySelectorAll<HTMLElement>('body *')) {
          Object.assign(e.style, { lineHeight: '1.5', letterSpacing: '0.12em', wordSpacing: '0.16em' });
          if (e.tagName === 'P') e.style.marginBottom = '2em';
        }
      });
      expect(await overflow(page), 'with wide text spacing').toBeLessThanOrEqual(0);
      await visit(page, path);
      await page.evaluate(() => (document.documentElement.style.fontSize = '200%'));
      expect(await overflow(page), 'with text at 200%').toBeLessThanOrEqual(0);
    });
  }
});

for (const path of pages) {
  test(`/${path} can be walked by keyboard with focus always in sight`, async ({ page }) => {
    await visit(page, path);
    const faults: string[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 150; i++) {
      await page.keyboard.press('Tab');
      const stop = await page.evaluate(() => {
        const e = document.activeElement as HTMLElement | null;
        if (!e || e === document.body) return null;
        e.dataset['walk'] ??= String(Math.random());
        const r = e.getBoundingClientRect();
        const style = getComputedStyle(e);
        const covered = [r.top + 2, r.top + r.height / 2, r.bottom - 2].every((y) => {
          const top = document.elementFromPoint(r.left + r.width / 2, y);
          return !top || (top !== e && !e.contains(top) && top.closest('.bar, .side') !== null);
        });
        return {
          key: e.dataset['walk'],
          name: `${e.tagName} ${e.textContent!.trim().slice(0, 30)}`,
          outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) > 0,
          covered,
        };
      });
      if (!stop) continue;
      if (seen.has(stop.key)) break;
      seen.add(stop.key);
      if (!stop.outlined) faults.push(`no visible focus: ${stop.name}`);
      if (stop.covered) faults.push(`hidden behind navigation: ${stop.name}`);
    }
    expect(seen.size).toBeGreaterThan(0);
    expect(faults).toEqual([]);
  });
}
