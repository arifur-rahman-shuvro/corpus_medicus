import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { sections } from '../../src/config/sections';

const paths = ['', ...sections.map((s) => `${s.slug}/`), 'settings/', 'about/', 'offline/'];

function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`${colorScheme} theme`, () => {
    test.use({ colorScheme });
    for (const path of paths) {
      test(`page /${path} loads, is accessible and fits`, async ({ page }) => {
        const errors = watchErrors(page);
        const response = await page.goto(`./${path}`);
        expect(response?.status()).toBe(200);
        await expect(page.locator('h1')).toHaveCount(1);
        await expect(page.getByText('Not medical advice')).toBeVisible();
        const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
        expect(axe.violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
        const overflow = (await page.evaluate(() => document.documentElement.scrollWidth)) - page.viewportSize()!.width;
        expect(overflow).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });
    }
  });
}

test('the right navigation shows for the screen width', async ({ page }, info) => {
  await page.goto('./');
  const phone = info.project.name === 'phone';
  await expect(page.getByRole('navigation', { name: 'Quick' })).toBeVisible({ visible: phone });
  await expect(page.getByRole('navigation', { name: 'Main', exact: true })).toBeVisible({ visible: !phone });
});

test('navigation reaches a section and marks it current', async ({ page }, info) => {
  await page.goto('./');
  const nav = page.getByRole('navigation', { name: info.project.name === 'phone' ? 'Quick' : 'Main', exact: true });
  await nav.locator('a[href$="/subjects/"]').click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Subject Library');
  await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
});

test('phone drawer opens and closes with the keyboard', async ({ page }, info) => {
  test.skip(info.project.name !== 'phone');
  await page.goto('./');
  await page.getByRole('button', { name: 'More' }).press('Enter');
  const drawer = page.getByRole('navigation', { name: 'All sections' });
  await expect(drawer).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
});

test('a chosen theme is kept after reload', async ({ page }) => {
  await page.goto('./settings/');
  await page.getByLabel('Dark').check();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByLabel('Dark')).toBeChecked();
});

test('keyboard users can skip to the content', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main')).toBeFocused();
});

test('fits a 320 px screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of paths) {
    await page.goto(`./${path}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
});
