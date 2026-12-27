import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/corpus_medicus/demo/arena/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
const oneFormat = async (page: Page, format: string) => {
  await page.getByLabel('Format').selectOption(format);
  await expect(page.getByText('1 question matches.')).toBeVisible();
};

/** The running test as stored; reloading before the write finishes would lose the step. */
const stored = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const opening = indexedDB.open('corpus-medica.v1');
        opening.onerror = () => reject(opening.error);
        opening.onsuccess = () => {
          const read = opening.result.transaction('settings').objectStore('settings').get('arena-test:demo');
          read.onsuccess = () => {
            opening.result.close();
            resolve(read.result?.value ?? '');
          };
        };
      }),
  );

test('the arena offers a test from the real questions and links the demo', async ({ page }) => {
  await page.goto('/corpus_medicus/arena/');
  await expect(page.getByRole('button', { name: 'Start test' })).toBeVisible();
  await page.getByRole('link', { name: 'Try the arena with demo questions' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo arena');
});

test('marks can be held to the end, then every answer is reviewed', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page);
  await oneFormat(page, 'single-best-answer');
  await page.getByLabel('Show marks only at the end').check();
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.getByRole('radio', { name: '4' }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Answer recorded.')).toBeVisible();
  await expect(page.getByText('correct answer')).toHaveCount(0);
  await expect(page.getByText('A square has four sides.')).toHaveCount(0);
  await page.getByRole('button', { name: 'Finish test' }).click();
  await expect(page.getByRole('heading', { name: 'Result: 100%' })).toBeFocused();
  await expect(page.getByText('✓ correct answer')).toBeVisible();
  await expect(page.getByText('A square has four sides.')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: 'Take this test again' }).click();
  await expect(page.getByRole('radio', { name: '4' })).not.toBeChecked();
  expect(errors).toEqual([]);
});

test('an unfinished test can be resumed or abandoned, and mistakes come back', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('button', { name: 'My mistakes' })).toBeDisabled();
  await page.getByRole('button', { name: 'Quick five' }).click();
  await expect(page.getByRole('heading', { name: 'Question 1 of 5' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect.poll(() => stored(page)).toContain('"at":1');
  await open(page);
  await expect(page.getByText('You have a test in progress')).toBeVisible();
  await page.getByRole('button', { name: 'Resume' }).click();
  await expect(page.getByRole('heading', { name: 'Question 2 of 5' })).toBeVisible();
  await page.getByRole('button', { name: 'Finish test' }).click();
  await expect(page.getByText('5 not answered.')).toBeVisible();
  await page.getByRole('button', { name: 'Yes, finish now' }).click();
  await expect(page.getByRole('heading', { name: 'Result: 0%' })).toBeVisible();
  await expect(page.getByText('Not answered.')).toHaveCount(5);

  await page.getByRole('button', { name: 'New test' }).click();
  await expect(page.getByText('You have a test in progress')).toHaveCount(0);
  await oneFormat(page, 'single-best-answer');
  await page.getByRole('button', { name: 'Start test' }).click();
  await page.getByRole('radio', { name: '3' }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Score: 0%')).toBeVisible();
  // Leaving before the answer is stored would lose it.
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await open(page);
  await page.getByRole('button', { name: 'Abandon' }).click();
  await expect(page.getByRole('button', { name: 'My mistakes' })).toBeEnabled();
  await page.getByRole('button', { name: 'My mistakes' }).click();
  await expect(page.getByRole('heading', { name: 'Question 1 of 1' })).toBeVisible();
});

test('a timed test ends by itself', async ({ page }) => {
  await page.clock.install();
  await open(page);
  await page.getByLabel('Time limit').selectOption('1');
  await expect(page.getByLabel('Show marks only at the end')).toBeChecked();
  await page.getByRole('button', { name: 'Start test' }).click();
  await expect(page.getByRole('timer')).toContainText('1:00');
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.clock.runFor(62_000);
  await expect(page.getByText('Time ran out.')).toBeVisible();
});
