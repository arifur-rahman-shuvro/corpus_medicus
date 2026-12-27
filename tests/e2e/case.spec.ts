import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('a case unfolds step by step, never blocks and can restart', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto('/corpus_medicus/clinical-lab/');
  await expect(page.getByRole('link', { name: /The tooth that would not go numb/ })).toBeVisible();
  await page.getByRole('link', { name: 'Try the lab with a demo case' }).click();
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(page.getByText('Sam rode over broken glass')).toHaveCount(0);

  await page.getByRole('button', { name: 'Show next step' }).click();
  await expect(page.getByRole('heading', { name: 'Step 2 of 5: History' })).toBeFocused();
  await page.getByRole('radio', { name: 'What changed about a week ago?' }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Score: 100%')).toBeVisible();
  await expect(page.getByText('cannot separate one cause')).toBeVisible();

  await page.getByRole('button', { name: 'Show next step' }).click();
  await page.getByRole('checkbox', { name: 'Measure the tyre pressure' }).check();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Score: 50%')).toBeVisible();

  await page.getByRole('button', { name: 'Show next step' }).click();
  await page.getByRole('button', { name: 'Skip and show next step' }).click();
  await expect(page.getByText('Applies to: Demo workshop')).toBeVisible();
  // A skipped decision is closed once later facts are on screen.
  await expect(page.getByText('Skipped. The answers are shown above.')).toHaveCount(1);
  await expect(page.getByRole('radio', { name: 'A slow puncture in the tube' })).toBeDisabled();
  await page.getByRole('button', { name: 'Skip and finish' }).click();
  await expect(page.getByRole('heading', { name: 'Your decisions' })).toBeFocused();
  await expect(page.getByRole('listitem').filter({ hasText: 'Investigations: skipped' })).toBeVisible();
  await expect(page.getByRole('listitem').filter({ hasText: 'Examination: 50%' })).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);

  await page.getByRole('button', { name: 'Start again' }).click();
  await expect(page.getByRole('heading', { name: /^Step / })).toHaveCount(1);
  await page.getByRole('button', { name: 'Show next step' }).click();
  await expect(page.getByRole('radio', { name: 'What changed about a week ago?' })).not.toBeChecked();
  expect(errors).toEqual([]);
});
