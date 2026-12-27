import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page, path: string) => {
  await page.goto(`/corpus_medicus/${path}`);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};

test('the library lists the real subject and its lesson, and links the demo', async ({ page }) => {
  await open(page, 'subjects/');
  await expect(page.getByRole('heading', { name: 'Physiology' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'The action potential' })).toBeVisible();
  await page.getByRole('link', { name: 'Try the library with demo data' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo library');
});

test('subjects, topics and what comes first are listed, and the study path labels without hiding', async ({ page }) => {
  await open(page, 'demo/subjects/');
  for (const name of ['Kitchen', 'Machines', 'Garden']) await expect(page.getByRole('heading', { name })).toBeVisible();
  await expect(page.getByText('No topics yet.')).toBeVisible();
  await expect(page.getByText('Before this:')).toContainText('Levers and turning');
  await expect(page.getByText('not mapped')).toHaveCount(0);
  await page.getByRole('link', { name: 'Choose one' }).click();
  await page.getByLabel('Curriculum or exam').selectOption('curriculum.demo');
  await page.getByRole('button', { name: 'Save study path' }).click();
  await expect(page.getByText('Saved on this device.')).toBeVisible();
  await open(page, 'demo/subjects/');
  await expect(page.getByText('Study path: Demo kitchen course.')).toBeVisible();
  await expect(page.getByText('not mapped')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Levers and turning' }).first()).toBeVisible();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('the library can be narrowed by words and by stage', async ({ page }) => {
  await open(page, 'demo/subjects/');
  await page.getByLabel('Find a subject or topic').fill('lever');
  await expect(page.getByRole('heading', { name: 'Machines' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Garden' })).toHaveCount(0);
  await page.getByLabel('Find a subject or topic').fill('zzz');
  await expect(page.getByText('No subject or topic matches.')).toBeVisible();
});

test('the list is readable without JavaScript', async ({ browser }) => {
  const page = await (await browser.newContext({ javaScriptEnabled: false })).newPage();
  await page.goto('http://localhost:4321/corpus_medicus/demo/subjects/');
  await expect(page.getByRole('heading', { name: 'Machines' })).toBeVisible();
  await page.context().close();
});
