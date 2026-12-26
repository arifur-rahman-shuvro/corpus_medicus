import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const tags = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

test('quick find opens from the keyboard, filters and searches', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog', { name: 'Quick find' });
  await expect(dialog).toBeVisible();
  expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
  await page.getByLabel('Go to a page or search').fill('arena');
  await expect(dialog.getByRole('listitem')).toHaveCount(1);
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Knowledge Arena');
  await page.getByRole('button', { name: 'Quick find' }).click();
  await page.getByLabel('Go to a page or search').fill('bicycle');
  await page.getByRole('link', { name: 'Search lessons and notes for “bicycle”' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'result' })).toBeVisible();
});

test('the theme can be switched from any page and is kept', async ({ page }) => {
  await page.goto('./about/');
  await page.getByRole('button', { name: 'Change theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the wide menu can be collapsed and stays so', async ({ page }, info) => {
  test.skip(info.project.name !== 'desktop');
  await page.goto('./');
  await page.getByRole('button', { name: 'Collapse menu' }).click();
  await page.reload();
  await expect(page.getByRole('button', { name: 'Collapse menu' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('navigation', { name: 'Main', exact: true }).getByRole('link', { name: 'Subject Library' })).toBeVisible();
});

test('the design system page is accessible in both themes and fits', async ({ page }) => {
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto('./design/');
    expect((await new AxeBuilder({ page }).withTags(tags).analyze()).violations).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
});
