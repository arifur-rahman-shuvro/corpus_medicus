import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/corpus_medicus/demo/imaging/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
  await expect(canvas(page)).toHaveAttribute('data-shown', /phantom-1/);
};
const canvas = (page: Page) => page.locator('.radiology canvas').first();
/** The grey value at a point of the 256-pixel picture. */
const grey = (page: Page, x: number, y: number) =>
  canvas(page).evaluate((c: HTMLCanvasElement, [px, py]) => c.getContext('2d')!.getImageData(px!, py!, 1, 1).data[0], [x, y]);

test('slices, brightness, inversion and zoom change the picture', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await open(page);
  await expect.poll(() => grey(page, 128, 128)).toBeGreaterThan(80);
  await page.getByRole('button', { name: 'Picture: next slice' }).click();
  await page.getByRole('button', { name: 'Picture: next slice' }).click();
  await expect(canvas(page)).toHaveAttribute('data-shown', /phantom-3/);
  await expect.poll(() => grey(page, 132, 84)).toBe(255);
  const faint = async () => (await grey(page, 162, 148))! - (await grey(page, 128, 128))!;
  const before = await faint();
  await page.getByRole('button', { name: 'Faint detail' }).click();
  await expect.poll(faint).toBeGreaterThan(before * 4);
  await page.getByRole('button', { name: 'Invert' }).click();
  await expect.poll(() => grey(page, 5, 5)).toBe(255);
  await page.getByRole('button', { name: 'Reset' }).click();
  await expect.poll(() => grey(page, 5, 5)).toBe(0);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect.poll(() => grey(page, 5, 5)).toBeGreaterThan(80);
  expect(errors).toEqual([]);
});

test('findings stay hidden until asked for, then lead to their slice', async ({ page }) => {
  await open(page);
  await expect(page.locator('.radiology circle')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Small bead' })).toBeHidden();
  await page.getByRole('button', { name: 'Show findings' }).click();
  await page.getByRole('button', { name: 'Small bead' }).click();
  await expect(canvas(page)).toHaveAttribute('data-shown', /phantom-3/);
  await expect(page.locator('.radiology circle.selected')).toHaveCount(1);
  await expect(page.locator('.detail')).toContainText('slice 3');
});

test('two slices can be compared, without accessibility faults', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Compare slices' }).click();
  await expect(page.locator('.radiology canvas')).toHaveCount(2);
  await expect(page.locator('.radiology canvas').nth(1)).toHaveAttribute('data-shown', /phantom-2/);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
});

test('a picture that cannot load says so', async ({ page }) => {
  await page.route('**/demo-phantom-1.png', (route) => route.abort());
  await page.goto('/corpus_medicus/demo/imaging/');
  await expect(page.getByText('This picture could not be loaded.')).toBeVisible();
});

test('the atlas is honest about having no imaging', async ({ page }) => {
  await page.goto('/corpus_medicus/atlas/');
  await expect(page.getByText('No imaging yet.')).toBeVisible();
});

test('a zoomed picture can be moved without dragging', async ({ page }) => {
  await open(page);
  await expect(page.getByRole('group', { name: 'Move picture' })).toBeHidden();
  await page.getByRole('button', { name: 'Zoom in' }).click();
  const view = () => page.locator('.radiology svg').getAttribute('viewBox');
  const before = await view();
  await page.getByRole('button', { name: 'Move left' }).click();
  await expect.poll(view).not.toBe(before);
});
