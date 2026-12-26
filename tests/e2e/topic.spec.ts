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

test('home offers to continue the last lesson', async ({ page }) => {
  await page.goto('./demo/topic/');
  // The private-note tools record the visit once they are on the page.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect
    .poll(() => page.evaluate(() => new Promise<number>((done) => {
      const open = indexedDB.open('corpus-medica.v1');
      // Never create the database here: an empty one would stop the app making its tables.
      open.onupgradeneeded = () => open.transaction!.abort();
      open.onerror = () => done(0);
      open.onsuccess = () => {
        const count = open.result.transaction('history').objectStore('history').count();
        count.onsuccess = () => done(count.result);
      };
    })))
    .toBeGreaterThan(0);
  await page.goto('./');
  await expect(page.getByRole('link', { name: /^Continue: Demo topic/ })).toBeVisible();
});

test('a case comes back where it was left', async ({ page }) => {
  await page.goto('./demo/case/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await page.getByRole('button', { name: /show next step/i }).click();
  await expect(page.getByRole('heading', { name: /^Step 2 of/ })).toBeVisible();
  await page.waitForTimeout(300);
  await page.reload();
  await expect(page.getByRole('heading', { name: /^Step 2 of/ })).toBeVisible();
});

test('find the part says right or wrong', async ({ page }) => {
  await page.goto('./demo/topic/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  const figure = page.locator('figure.diagram').first();
  await figure.scrollIntoViewIfNeeded();
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await figure.getByRole('button', { name: 'Find the part' }).click();
  const sought = (await figure.locator('.find strong').innerText()).replace(/^Find: |\.$/g, '');
  const parts = figure.locator('.chips button');
  // Try parts in turn until the right one.
  for (let i = 0; i < (await parts.count()); i++) {
    await parts.nth(i).click();
    if (await figure.getByText('✓ Found it.').isVisible()) break;
    await expect(figure.locator('.find')).toContainText('✗ That is');
  }
  await expect(figure.locator('.find')).toContainText('✓ Found it.');
  await expect(figure.locator('.chips button[aria-pressed="true"]')).toHaveText(sought);
});
