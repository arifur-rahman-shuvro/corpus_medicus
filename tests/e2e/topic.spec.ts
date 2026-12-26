import { expect, test } from '@playwright/test';

test('a lesson shows key points, a contents list and its connections', async ({ page }) => {
  await page.goto('./demo/topic/');
  await expect(page.locator('.callout-key li')).toHaveCount(3);
  const contents = page.getByRole('navigation', { name: 'On this page' });
  // Narrow screens keep the list closed above the text; wide ones show it beside the text.
  const closed = page.locator('.toc-phone summary');
  if (await closed.isVisible()) await closed.click();
  await contents.getByRole('link', { name: 'Looking closer' }).click();
  await expect(page).toHaveURL(/#looking-closer$/);
  await expect(page.getByRole('heading', { name: 'Connections' })).toBeVisible();
});

test('a check inside the lesson explains the answer', async ({ page }) => {
  await page.goto('./demo/topic/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const check = page.locator('.check-yourself');
  await check.getByLabel('The bell is broken').check();
  await check.getByRole('button', { name: 'Check answer' }).click();
  await expect(check.getByText('✗ Not correct')).toBeVisible();
  await expect(check.getByText('Key point', { exact: true })).toBeVisible();
});
