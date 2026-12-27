import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page, path: string) => {
  await page.goto(`./${path}`);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
test('the action potential lesson works, fits the screen and cites its sources', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page, 'topics/action-potential/');
  await page.getByRole('button', { name: 'Voltage-gated sodium channel' }).click();
  await expect(page.getByText('It makes the upstroke.').first()).toBeVisible();
  await expect(page.locator('.references li')).toHaveCount(10);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  expect(errors).toEqual([]);
});

test('blocking sodium channels stops the model nerve firing', async ({ page }) => {
  await open(page, 'science-lab/action-potential/');
  const results = page.locator('dd');
  await expect(results.first()).toHaveText('40.4 mV');
  await page.getByRole('slider', { name: /Sodium channels blocked/ }).fill('100');
  await expect(results.nth(1)).toHaveText('0 ms');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('the case runs from the lesson link', async ({ page }) => {
  await open(page, 'clinical-lab/slow-to-numb/');
  await page.getByRole('button', { name: 'Show next step' }).click();
  await page.getByRole('radio', { name: /Cross the nerve membrane/ }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Score: 100%')).toBeVisible();
});
