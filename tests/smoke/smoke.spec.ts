/** Runs against a published site: SMOKE_URL=https://…/corpus_medicus/ npm run smoke */
import { expect, test } from '@playwright/test';

test('loads, navigates, searches and works offline', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));

  expect((await page.goto(''))?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await page.getByRole('contentinfo').getByRole('link', { name: 'About and privacy' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('About and privacy');

  await page.goto('search/');
  await page.getByLabel('Search for').fill('pedalling');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('link', { name: /Demo topic/ })).toBeVisible();

  await page.goto('');
  await page.waitForFunction(async () => (await navigator.serviceWorker.ready) && navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  expect(errors).toEqual([]);
});
