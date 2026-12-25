import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const base = '/corpus_medicus/';

async function open(page: Page, path: string) {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  expect((await page.goto(base + path))?.status()).toBe(200);
  // Islands drop the "ssr" attribute once they are interactive.
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  return errors;
}

async function sound(page: Page) {
  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
}

for (const path of ['demo/', 'demo/topic/', 'demo/questions/', 'demo/simulation/', 'demo/pendulum/', 'science-lab/', 'demo/case/', 'clinical-lab/', 'demo/arena/', 'arena/', 'demo/graph/', 'graph/', 'demo/studio/', 'studio/', 'demo/revision/', 'revision/', 'demo/subjects/', 'subjects/', 'demo/imaging/']) {
  for (const theme of ['light', 'dark'] as const) {
    test(`${path} is accessible and fits (${theme})`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      const errors = await open(page, path);
      await sound(page);
      expect(errors).toEqual([]);
    });
  }
}

test('questions can be answered, scored and retried', async ({ page }) => {
  const errors = await open(page, 'demo/questions/');
  const card = (stem: string) => page.locator('article.question').filter({ has: page.getByRole('heading', { name: stem }) });

  const sba = card('How many sides has a square?');
  await sba.getByRole('radio', { name: '4' }).check();
  await sba.getByRole('button', { name: 'Check answer' }).click();
  await expect(sba.getByText('Score: 100%')).toBeVisible();
  await sba.getByRole('button', { name: 'Try again' }).click();
  await expect(sba.getByRole('button', { name: 'Check answer' })).toBeDisabled();

  const match = card('Match each shape to its sides');
  await match.getByLabel('Triangle').selectOption('3 sides');
  await match.getByLabel('Square').selectOption('4 sides');
  await match.getByLabel('Hexagon').selectOption('3 sides');
  await match.getByRole('button', { name: 'Check answer' }).click();
  await expect(match.getByText('Score: 67%')).toBeVisible();

  const order = card('Put these days in order');
  for (const [target, day] of ['Monday', 'Tuesday', 'Wednesday', 'Thursday'].entries()) {
    const items = order.getByRole('listitem');
    let at = (await items.locator('span').allTextContents()).indexOf(day);
    for (; at > target; at--) await order.getByRole('button', { name: `Move ${day} up` }).press('Enter');
  }
  await order.getByRole('button', { name: 'Check answer' }).click();
  await expect(order.getByText('Score: 100%')).toBeVisible();

  const flash = card('Front: the capital of Bangladesh');
  await flash.getByRole('button', { name: 'Turn card over' }).click();
  await flash.getByRole('button', { name: 'Good' }).click();
  await expect(flash.getByText('Your own rating: 100%')).toBeVisible();

  await sound(page);
  expect(errors).toEqual([]);
});

test('diagram, steps and citation work', async ({ page }) => {
  await open(page, 'demo/topic/');
  await page.getByRole('button', { name: 'Chain' }).click();
  await expect(page.locator('.detail')).toContainText('Carries the turning force');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(page.locator('.diagram svg')).not.toHaveAttribute('viewBox', '0 0 300 180');
  await page.getByRole('checkbox', { name: 'Drive' }).uncheck();
  await expect(page.getByRole('button', { name: 'Chain' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Recall mode' }).click();
  await expect(page.getByRole('button', { name: 'Part 1: show name' })).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Step 2 of 3')).toBeVisible();
  await page.locator('a.cite').click();
  await expect(page).toHaveURL(/#ref\.demo$/);
});

test('simulation responds and checks a prediction', async ({ page }) => {
  await open(page, 'demo/simulation/');
  await page.getByRole('radio', { name: 'lower' }).check();
  await page.getByRole('slider', { name: /Cooling constant/ }).press('ArrowRight');
  await expect(page.getByText('You predicted “lower”. Temperature after 10 minutes went: lower.')).toBeVisible();
  await page.getByText('Table of values').click();
  await expect(page.getByRole('table')).toBeVisible();
  await page.getByRole('button', { name: 'Reset' }).click();
});
