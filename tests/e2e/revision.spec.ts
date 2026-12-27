import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page, path: string) => {
  await page.goto(`/corpus_medicus/${path}`);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
const suggested = (page: Page, title: string) => page.getByRole('link', { name: title, exact: true });

test('a new learner gets an honest start on Home and in the Revision Center', async ({ page }) => {
  await open(page, '');
  await expect(page.getByText('This fills in as you study.')).toBeVisible();
  await open(page, 'revision/');
  await expect(page.getByRole('heading', { name: 'Due now: 0' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'The action potential', exact: true }).first()).toBeVisible();
  await expect(page.getByText('No curriculum has been added yet.')).toBeVisible();
});

test('the study path changes what is suggested, and is kept', async ({ page }) => {
  await open(page, 'demo/revision/');
  await expect(suggested(page, 'Levers and turning')).toBeVisible();
  await page.getByLabel('Curriculum or exam').selectOption('curriculum.demo');
  await page.getByLabel('Country').fill('Bangladesh');
  await page.getByRole('button', { name: 'Save study path' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await expect(suggested(page, 'Making tea')).toBeVisible();
  await expect(suggested(page, 'Levers and turning')).toBeHidden();
  await page.reload();
  await expect(page.getByLabel('Country')).toHaveValue('Bangladesh');
  await expect(suggested(page, 'Making tea')).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('a dismissed suggestion stays away today and returns tomorrow', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T06:00:00Z') });
  await open(page, 'demo/revision/');
  await page.getByRole('button', { name: 'Not today: Levers and turning' }).click();
  await expect(page.getByText('Nothing to suggest yet.')).toBeVisible();
  await page.reload();
  await expect(page.getByText('Nothing to suggest yet.')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-12-26T06:00:00Z'));
  await page.reload();
  await expect(suggested(page, 'Levers and turning')).toBeVisible();
});

test('a due card shows on Home and is reviewed in the Revision Center', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-24T06:00:00Z') });
  await open(page, 'demo/questions/');
  const card = page.locator('article.question').filter({ has: page.getByRole('heading', { name: /capital of Bangladesh/ }) });
  await card.getByRole('button', { name: 'Turn card over' }).click();
  await card.getByRole('button', { name: 'Again' }).click();
  await expect(card.getByText('Saved on this device.')).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-12-26T06:00:00Z'));
  await open(page, '');
  await expect(page.getByText('Cards due: 1.')).toBeVisible();
  await page.getByRole('link', { name: 'Review due cards' }).click();
  await page.getByRole('button', { name: 'Start revision' }).click();
  await page.getByRole('button', { name: 'Turn card over' }).click();
  await page.getByRole('button', { name: 'Good' }).click();
  await expect(page.getByRole('heading', { name: 'Due now: 0' })).toBeVisible();
});
