import { expect, test } from '@playwright/test';
import { readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const pages = (dir: string, under = ''): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return pages(path, `${under}${name}/`);
    return name === 'index.html' ? [under] : [];
  });

test('no page contacts another site or sets a cookie', async ({ page, context, baseURL }, info) => {
  test.skip(info.project.name !== 'phone', 'the same files at every width');
  test.setTimeout(120_000);
  const elsewhere: string[] = [];
  let origin = '';
  context.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.origin !== origin) elsewhere.push(request.url());
  });
  for (const path of pages('dist')) {
    origin ||= new URL(baseURL ?? 'http://localhost:4321').origin;
    await page.goto(`/corpus_medicus/${path}`);
    await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
    await page.waitForLoadState('networkidle');
  }
  expect(elsewhere).toEqual([]);
  expect(await context.cookies()).toEqual([]);
});

test('a backup naming built-in object words is shown as plain text', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/corpus_medicus/my-learning/');
  const data = { bookmarks: [{ targetId: 'constructor', title: 'Odd one', updated: 1 }], notes: [{ id: 'n', targetId: 'toString', text: '<img src=x onerror=alert(1)>', updated: 1 }] };
  const file = { format: 'corpus-medica-backup', formatVersion: 1, appVersion: 'x', created: '2026-01-01', data };
  await page.getByLabel('Restore from a backup file').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(file)) });
  await page.getByRole('button', { name: 'Merge with my data' }).click();
  await expect(page.getByText('<img src=x onerror=alert(1)>')).toBeVisible();
  await expect(page.getByText('Odd one')).toBeVisible();
  await expect(page.locator('main img[src="x"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});
