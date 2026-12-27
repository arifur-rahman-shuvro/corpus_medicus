import { expect, test } from '@playwright/test';

test('the lab lists the real experiment and links the demos', async ({ page }) => {
  await page.goto('/corpus_medicus/science-lab/');
  await expect(page.getByRole('link', { name: /Make a nerve fire/ })).toBeVisible();
  await page.getByRole('link', { name: 'A swinging pendulum' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo pendulum');
});

test('buttons change values, predictions are checked and unusual values are flagged', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/corpus_medicus/demo/pendulum/');
  await expect(page.locator('dd').first()).toHaveText('2.01 s');

  await page.getByRole('radio', { name: 'same' }).check();
  await page.getByRole('button', { name: 'Raise weight of the bob' }).click();
  await expect(page.getByText('went: same')).toBeVisible();

  await page.getByLabel('Result to predict').selectOption('rate');
  await page.getByRole('radio', { name: 'higher' }).check();
  await page.getByRole('button', { name: 'Raise string length' }).click();
  await expect(page.getByText('Swings per minute went: lower')).toBeVisible();

  await page.getByRole('button', { name: 'Lower gravity' }).click();
  await page.getByRole('button', { name: 'Lower gravity' }).click();
  await expect(page.getByText('Outside the usual range: Gravity.')).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect(page.getByText('Outside the usual range')).toHaveCount(0);

  await page.getByRole('slider', { name: /String length/ }).fill('0.2');
  await expect(page.getByRole('button', { name: 'Lower string length' })).toBeDisabled();
  expect(errors).toEqual([]);
});
