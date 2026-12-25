import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/corpus_medicus/demo/graph/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
const map = (page: Page) => page.locator('.graph-map');

test('the map is honest about having no connections', async ({ page }) => {
  await page.goto('/corpus_medicus/graph/');
  await expect(page.getByText('No connections yet.')).toBeVisible();
  await page.getByRole('link', { name: 'Try the map with demo data' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo map');
});

test('the list gives every connection, with filters and depth', async ({ page }) => {
  await open(page);
  await expect(page.getByText('2 connections around Chain.')).toBeVisible();
  await page.getByLabel('How far out').selectOption('2');
  await expect(page.getByText('5 connections around Chain.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'mechanistic' }).uncheck();
  await expect(page.getByText('0 connections around Chain.')).toBeVisible();
  await page.getByRole('checkbox', { name: 'mechanistic' }).check();
  await page.getByLabel('Start from').selectOption('sprocket');
  await expect(page.getByRole('heading', { name: 'Learn first' })).toBeVisible();
  await page.getByRole('button', { name: 'Back wheel' }).first().click();
  await expect(page.getByText(/connections around Back wheel/)).toBeVisible();
});

test('the map draws on request, and tapping an item moves the start', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await open(page);
  await page.waitForLoadState('networkidle');
  expect(requested.filter((u) => u.includes('GraphMap'))).toEqual([]);

  await page.getByRole('button', { name: 'Show map' }).click();
  await expect(map(page).locator('canvas').first()).toBeVisible();
  await expect(map(page)).toHaveAttribute('data-items', '3');
  // The start item is drawn in the middle; its neighbours are around it.
  await map(page).scrollIntoViewIfNeeded();
  const box = (await map(page).boundingBox())!;
  const picture = await map(page).screenshot();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(async () => (await map(page).screenshot()).equals(picture)).toBe(false);
  await page.getByRole('button', { name: 'Fit' }).click();

  // Tap around the box until a neighbour is hit.
  await expect(async () => {
    for (let y = 0.1; y <= 0.9; y += 0.05) {
      for (let x = 0.1; x <= 0.9; x += 0.05) {
        if ((await map(page).getAttribute('data-focus')) !== 'chain') return;
        await map(page).scrollIntoViewIfNeeded();
        await map(page).click({ position: { x: box.width * x, y: box.height * y } });
      }
    }
    throw new Error('no item was hit');
  }).toPass({ timeout: 40_000 });
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
});

test('if the map cannot load, the list stays and says so', async ({ page }) => {
  await page.route('**/GraphMap*', (route) => route.abort());
  await open(page);
  await page.getByRole('button', { name: 'Show map' }).click();
  await expect(page.getByText('The map could not be shown.')).toBeVisible();
  await expect(page.getByText('2 connections around Chain.')).toBeVisible();
});
