import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const open = async (page: Page) => {
  await page.goto('/corpus_medicus/demo/atlas/');
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
};
const picture = (page: Page) => page.locator('.diagram svg');
const model = (page: Page) => page.locator('.model');

test('the atlas is honest about having no plates and links the demo', async ({ page }) => {
  await page.goto('/corpus_medicus/atlas/');
  await expect(page.getByText('No plates yet.')).toBeVisible();
  await page.getByRole('link', { name: 'Try the viewer with a demo plate' }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Demo plate: a toy house');
});

test('the picture zooms, pans by drag and keyboard, and resets', async ({ page }) => {
  await open(page);
  const svg = picture(page);
  await expect(svg).toHaveAttribute('viewBox', '0 0 400 300');
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(svg).toHaveAttribute('viewBox', '66.67 50 266.67 200');
  await svg.scrollIntoViewIfNeeded();
  const box = (await svg.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width, box.y + box.height, { steps: 5 });
  await page.mouse.up();
  await expect(svg).toHaveAttribute('viewBox', '0 0 266.67 200');
  await svg.press('ArrowRight');
  await expect(svg).toHaveAttribute('viewBox', '53.33 0 266.67 200');
  await page.getByRole('button', { name: 'Reset view' }).click();
  await expect(svg).toHaveAttribute('viewBox', '0 0 400 300');
  await page.getByRole('button', { name: 'Door' }).click();
  await expect(page.locator('.detail')).toContainText('The way in.');
});

test('two fingers zoom the picture', async ({ page }) => {
  await open(page);
  const svg = picture(page);
  await svg.scrollIntoViewIfNeeded();
  await svg.evaluate((el) => {
    const box = el.getBoundingClientRect();
    el.setPointerCapture = () => {};
    const fire = (type: string, pointerId: number, x: number) =>
      el.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId, clientX: box.left + box.width * x, clientY: box.top + box.height / 2 }));
    fire('pointerdown', 1, 0.4);
    fire('pointerdown', 2, 0.6);
    fire('pointermove', 1, 0.3);
    fire('pointermove', 2, 0.7);
    fire('pointerup', 1, 0.3);
    fire('pointerup', 2, 0.7);
  });
  const width = Number((await svg.getAttribute('viewBox'))!.split(' ')[2]);
  expect(width).toBeLessThan(250);
});

test('the 3D view loads on request, turns, and shares parts and layers', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const requested: string[] = [];
  page.on('request', (r) => requested.push(r.url()));
  await open(page);
  await page.waitForLoadState('networkidle');
  expect(requested.filter((u) => /Model3D|\.glb/.test(u))).toEqual([]);

  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(model(page).locator('canvas')).toBeVisible();
  // The pressed state is visible, not only announced.
  const toggle = page.getByRole('button', { name: 'Show 3D view' });
  const background = (name: string) => page.getByRole('button', { name }).evaluate((b) => getComputedStyle(b).backgroundColor);
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await background('Show 3D view')).not.toBe(await background('Closer'));
  const before = await model(page).getAttribute('data-view');
  await page.getByRole('button', { name: 'Turn left' }).click();
  await expect(model(page)).not.toHaveAttribute('data-view', before!);
  await model(page).press('0');
  await expect(model(page)).toHaveAttribute('data-view', before!);

  // The picture really is drawn, and choosing a part changes it.
  const shot = () => model(page).locator('canvas').screenshot();
  const plain = await shot();
  await page.getByRole('button', { name: 'Roof' }).click();
  await expect.poll(async () => (await shot()).equals(plain)).toBe(false);
  const highlighted = await shot();
  await page.getByRole('checkbox', { name: 'Shell' }).uncheck();
  await expect.poll(async () => (await shot()).equals(highlighted)).toBe(false);

  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(picture(page)).toBeVisible();
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(model(page).locator('canvas')).toBeVisible();
  expect(errors).toEqual([]);
});

test('without WebGL the picture stays and says why', async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith('webgl') ? null : (real as Function).call(this, type, ...rest);
    } as typeof real;
  });
  await open(page);
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(page.getByRole('status').filter({ hasText: 'cannot show 3D' })).toBeVisible();
  await expect(picture(page)).toBeVisible();
});

test('a missing model or a lost graphics context falls back to the picture', async ({ page }) => {
  await page.route('**/demo-house.glb', (route) => route.abort());
  await open(page);
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(page.getByText('The 3D view could not be shown.')).toBeVisible();
  await expect(picture(page)).toBeVisible();

  await page.unroute('**/demo-house.glb');
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(model(page).locator('canvas')).toBeVisible();
  await model(page).locator('canvas').evaluate((c: HTMLCanvasElement) => c.getContext('webgl2')!.getExtension('WEBGL_lose_context')!.loseContext());
  await expect(page.getByText('The 3D view could not be shown.')).toBeVisible();
  await expect(picture(page)).toBeVisible();
});

test('the plate passes accessibility checks in both views', async ({ page }) => {
  await open(page);
  const check = async () => expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await check();
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(model(page).locator('canvas')).toBeVisible();
  await check();
});
