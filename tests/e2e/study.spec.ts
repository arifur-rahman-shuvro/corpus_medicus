import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { readFile } from 'node:fs/promises';

const base = '/corpus_medicus/';

async function open(page: Page, path: string) {
  await page.goto(base + path);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}

test('notes, answers and backup stay on the device and round-trip', async ({ page, baseURL }) => {
  const errors: string[] = [];
  const foreign: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('request', (r) => {
    const url = new URL(r.url());
    if (url.protocol.startsWith('http') && (url.host !== new URL(baseURL!).host || r.method() !== 'GET')) foreign.push(r.url());
  });

  await open(page, 'demo/topic/');
  await page.getByRole('button', { name: 'Bookmark' }).click();
  await expect(page.getByRole('button', { name: 'Bookmarked' })).toBeVisible();
  await page.getByLabel('Note', { exact: true }).fill('Chain drives the back wheel');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
  await page.getByText('Pedalling turns a chain').selectText();
  await page.getByRole('button', { name: 'Highlight yellow' }).click();
  await expect(page.getByRole('button', { name: /Remove highlight Pedalling/ })).toBeVisible();
  await expect.poll(() => page.evaluate(() => CSS.highlights.get('cm-yellow')?.size)).toBe(1);

  await open(page, 'demo/questions/');
  const sba = page.locator('article.question').filter({ has: page.getByRole('heading', { name: 'How many sides has a square?' }) });
  await sba.getByRole('radio', { name: '5' }).check();
  await sba.getByRole('button', { name: 'Check answer' }).click();
  await expect(sba.getByText('Saved on this device.')).toBeVisible();

  await open(page, 'my-learning/');
  await expect(page.locator('.stat', { hasText: 'Answers recorded' }).locator('b')).toHaveText('1');
  await expect(page.getByText('Chain drives the back wheel')).toBeVisible();
  await page.getByLabel('What did you study today?').fill('Tried the demo');
  await page.getByRole('button', { name: 'Add entry' }).click();
  await expect(page.getByText('Tried the demo', { exact: true })).toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);

  const waiting = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save a backup' }).click();
  const path = await (await waiting).path();
  expect(JSON.parse(await readFile(path, 'utf8')).counts).toMatchObject({ notes: 1, bookmarks: 1, highlights: 1, attempts: 1, cards: 1, journal: 1 });

  await page.getByLabel('Type DELETE to confirm').fill('DELETE');
  await page.getByRole('button', { name: 'Delete everything' }).click();
  await expect(page.getByText('Chain drives the back wheel')).toHaveCount(0);

  await page.getByLabel('Restore from a backup file').setInputFiles(path);
  await page.getByRole('button', { name: 'Merge with my data' }).click();
  await expect(page.getByText('Backup merged.')).toBeVisible();
  await expect(page.getByText('Chain drives the back wheel')).toBeVisible();
  await expect(page.getByText('Tried the demo', { exact: true })).toBeVisible();

  await page.getByLabel('Restore from a backup file').setInputFiles({ name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{oops') });
  await expect(page.getByText('not valid JSON')).toBeVisible();

  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('a flashcard comes back for revision', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T06:00:00Z') });
  await open(page, 'demo/questions/');
  const card = page.locator('article.question').filter({ has: page.getByRole('heading', { name: /capital of Bangladesh/ }) });
  await card.getByRole('button', { name: 'Turn card over' }).click();
  await card.getByRole('button', { name: 'Again' }).click();
  await expect(card.getByText('Saved on this device.')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-12-26T06:00:00Z'));
  await open(page, 'my-learning/');
  await page.getByRole('button', { name: 'Start revision' }).click();
  await page.getByRole('button', { name: 'Turn card over' }).click();
  await page.getByRole('button', { name: 'Good' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await expect(page.locator('.stat', { hasText: 'Answers recorded' }).locator('b')).toHaveText('2');
});
