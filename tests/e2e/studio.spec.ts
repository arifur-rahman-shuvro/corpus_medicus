import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/corpus_medicus/demo/studio/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
const next = (page: Page) => page.getByRole('button', { name: 'Next', exact: true });
const lit = (page: Page) => page.locator('.diagram .part.lit');

test('the studio is honest about having no lessons', async ({ page }) => {
  await page.goto('/corpus_medicus/studio/');
  await expect(page.getByText('No lessons in the studio yet.')).toBeVisible();
  await page.getByRole('link', { name: 'Try the studio with a demo picture' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo studio: building a toy house');
});

test('steps change the layers and highlighted parts together with the text', async ({ page }) => {
  await open(page);
  await expect(page.getByText('Step 1 of 3')).toBeVisible();
  await expect(lit(page)).toHaveCount(1);
  await expect(page.locator('.diagram .part')).toHaveCount(3);
  await next(page).click();
  await expect(lit(page)).toHaveCount(2);
  await next(page).click();
  await expect(page.locator('.diagram .part')).toHaveCount(5);
  await expect(page.getByRole('checkbox', { name: 'Openings' })).toBeChecked();
  await expect(next(page)).toBeDisabled();
  await page.getByText('All steps').click();
  await page.getByRole('button', { name: 'Walls first' }).click();
  await expect(page.getByRole('checkbox', { name: 'Openings' })).not.toBeChecked();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('play moves through the steps and stops at the end', async ({ page }) => {
  await page.clock.install();
  await open(page);
  const play = page.getByRole('button', { name: 'Play' });
  await play.click();
  await page.clock.runFor(5000);
  await expect(page.getByText('Step 2 of 3')).toBeVisible();
  await page.clock.runFor(5000);
  await expect(page.getByText('Step 3 of 3')).toBeVisible();
  await expect(play).toHaveAttribute('aria-pressed', 'false');
});

test('a note on a part is kept and listed in the learning space', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: /^Walls/ }).click();
  await page.getByLabel('My note on Walls').fill('Build these first');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await page.reload();
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: /^Walls/ }).click();
  await expect(page.getByLabel('My note on Walls')).toHaveValue('Build these first');
  await page.goto('/corpus_medicus/my-learning/');
  await page.getByText('Notes and highlights').click();
  await expect(page.getByRole('link', { name: 'Demo plate: a toy house: Walls' })).toBeVisible();
});

test('full screen opens and closes', async ({ page }) => {
  await open(page);
  const button = page.getByRole('button', { name: 'Full screen' });
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
});
