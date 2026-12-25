import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { spawn, type ChildProcess } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

/**
 * These tests stop a real server to go offline, so service worker requests fail too.
 * The separate port gives them their own storage.
 */
const port = 4322;
const base = `http://localhost:${port}/corpus_medicus/`;
test.use({ serviceWorkers: 'allow', baseURL: base });
test.describe.configure({ mode: 'serial' });
// eslint-disable-next-line no-empty-pattern
test.beforeEach(({}, info) => test.skip(info.project.name !== 'phone', 'one width is enough for caching'));

let server: ChildProcess | undefined;
async function online(): Promise<void> {
  server = spawn(process.execPath, ['scripts/serve-dist.mjs'], { env: { ...process.env, PORT: String(port) } });
  await expect.poll(() => fetch(base).then((r) => r.ok, () => false)).toBe(true);
}
async function offline(): Promise<void> {
  const gone = new Promise((resolve) => server!.once('exit', resolve));
  server!.kill();
  await gone;
  server = undefined;
}
test.beforeEach(async ({}, info) => {
  if (info.project.name === 'phone') await online();
});
test.afterEach(async () => {
  if (server) await offline();
});

async function ready(page: Page, path: string) {
  await page.goto(base + path);
  await expect(page.locator('astro-island[ssr]')).toHaveCount(0);
}
const installed = (page: Page) =>
  page.waitForFunction(async () => (await navigator.serviceWorker.ready) && navigator.serviceWorker.controller !== null);

test('visited pages and search work offline; others show the offline page', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await ready(page, '');
  await installed(page);
  await ready(page, 'demo/topic/');
  await offline();

  await ready(page, 'demo/topic/');
  await page.getByRole('button', { name: 'Chain' }).click();
  await expect(page.locator('.detail')).toContainText('Carries the turning force');

  await ready(page, 'demo/questions/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('You are offline');

  await ready(page, 'search/');
  await page.getByLabel('Search for').fill('pedalling');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByRole('link', { name: /Demo topic/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test('search filters, suggests spellings, finds notes and remembers queries', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await ready(page, 'demo/topic/');
  await page.getByRole('textbox', { name: 'Note', exact: true }).fill('my pedal reminder');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Saved.', { exact: true })).toBeVisible();

  await ready(page, 'search/');
  await page.getByText('Filters').click();
  await page.getByLabel('Type').selectOption('simulation');
  await page.getByLabel('Search for').fill('demo');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.locator('#results li')).toHaveCount(2);
  await expect(page.getByRole('link', { name: 'Demo simulation' })).toBeVisible();

  await page.getByLabel('Type').selectOption('');
  await page.getByLabel('Search for').fill('pedal');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await expect(page.getByText('my pedal reminder')).toBeVisible();

  await page.getByLabel('Search for').fill('bycicle');
  await page.getByRole('button', { name: 'Search', exact: true }).click();
  await page.getByRole('button', { name: /Did you mean “bicycle”/ }).click();
  await expect(page.getByRole('link', { name: /Demo topic/ })).toBeVisible();

  const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  expect(axe.violations.map((v) => `${v.id}: ${v.nodes[0]?.target}`)).toEqual([]);
  await page.getByRole('button', { name: 'Clear recent searches' }).click();
  await expect(page.locator('#recent')).toBeHidden();
  expect(errors).toEqual([]);
});

test('a download opens offline, fails cleanly and can be removed', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo topic: how a bicycle moves' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo topic: how a bicycle moves' })).toBeVisible();
  await offline();

  // An interrupted download says so and leaves the finished one alone.
  await page.getByRole('button', { name: 'Download Subject: Demo' }).click();
  await expect(page.getByRole('alert')).toContainText('nothing was changed');
  expect(await page.evaluate(() => caches.keys().then((k) => k.filter((n) => /^cm-(dl|tmp)-/.test(n))))).toEqual(['cm-dl-topic.demo']);

  // Never visited, yet available because it was downloaded.
  await ready(page, 'demo/topic/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Demo topic');
  await expect(page.getByText('Available offline.')).toBeVisible();
  await page.getByRole('button', { name: 'Next' }).click();
  await expect(page.getByText('Step 2 of 3')).toBeVisible();

  await ready(page, 'offline/');
  await expect(page.getByRole('link', { name: /Demo topic/ })).toBeVisible();

  await ready(page, 'settings/');
  await page.getByRole('button', { name: 'Remove Demo topic: how a bicycle moves' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo topic: how a bicycle moves' })).toHaveCount(0);
  expect(await page.evaluate(() => caches.has('cm-dl-topic.demo'))).toBe(false);
});

test('an update waits for the learner and keeps their data', async ({ page }) => {
  const original = readFileSync('dist/sw.js', 'utf8');
  try {
    await ready(page, 'demo/topic/');
    await installed(page);
    await page.getByRole('textbox', { name: 'Note', exact: true }).fill('keep me');
    await page.getByRole('button', { name: 'Save note' }).click();
    await page.getByRole('button', { name: /Download for offline/ }).click();
    await expect(page.getByText('Available offline.')).toBeVisible();
    await expect(page.locator('#update')).toBeHidden();

    // Stands in for a new release: the worker file changes.
    writeFileSync('dist/sw.js', `${original}\n// next release`);
    await page.evaluate(async () => (await navigator.serviceWorker.ready).update());
    await expect(page.locator('#update')).toBeVisible();

    const reloaded = page.waitForEvent('load');
    await page.getByRole('button', { name: 'Update now' }).click();
    await reloaded;
    await expect(page.locator('#update')).toBeHidden();
    await expect(page.getByRole('textbox', { name: 'Note', exact: true })).toHaveValue('keep me');
    await expect(page.getByText('Available offline.')).toBeVisible();
  } finally {
    writeFileSync('dist/sw.js', original);
  }
});

test('repair clears app files and keeps notes', async ({ page }) => {
  await ready(page, 'demo/topic/');
  await installed(page);
  await page.getByRole('textbox', { name: 'Note', exact: true }).fill('survives repair');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect(page.getByText('Saved.', { exact: true })).toBeVisible();
  await ready(page, 'settings/');
  const reloaded = page.waitForEvent('load');
  await page.getByRole('button', { name: 'Repair app files' }).click();
  await reloaded;
  await ready(page, 'demo/topic/');
  await expect(page.getByRole('textbox', { name: 'Note', exact: true })).toHaveValue('survives repair');
});

test('the app can be installed', async ({ page }) => {
  await ready(page, '');
  await installed(page);
  const manifest = await page.evaluate(async () => (await fetch(document.querySelector<HTMLLinkElement>('link[rel="manifest"]')!.href)).json());
  expect(manifest).toMatchObject({ display: 'standalone', start_url: '/corpus_medicus/', scope: '/corpus_medicus/' });
  for (const icon of manifest.icons) expect((await page.request.get(`http://localhost:${port}${icon.src}`)).ok()).toBe(true);
  const session = await page.context().newCDPSession(page);
  const { installabilityErrors } = await session.send('Page.getInstallabilityErrors');
  // Test browser profiles are private ones, which Chrome never offers to install from.
  expect(installabilityErrors.filter((e) => e.errorId !== 'in-incognito')).toEqual([]);
});

test('a downloaded plate opens offline in 3D, which is not installed with the app', async ({ page }) => {
  await ready(page, '');
  await installed(page);
  const cached = () => page.evaluate(async () => {
    const urls = await Promise.all((await caches.keys()).map(async (k) => (await (await caches.open(k)).keys()).map((r) => r.url)));
    return urls.flat().filter((u) => /Model3D|\.glb/.test(u)).length;
  });
  expect(await cached()).toBe(0);
  await ready(page, 'settings/');
  await page.getByRole('button', { name: 'Download Demo plate: a toy house' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo plate: a toy house' })).toBeVisible();
  await offline();

  await ready(page, 'demo/atlas/');
  await page.getByRole('button', { name: 'Show 3D view' }).click();
  await expect(page.locator('.model canvas')).toBeVisible();
});

test('a downloaded experiment runs offline', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo pendulum' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo pendulum' })).toBeVisible();
  await offline();
  await ready(page, 'demo/pendulum/');
  await page.getByRole('button', { name: 'Raise string length' }).click();
  await expect(page.locator('dd').first()).toHaveText('2.11 s');
});

test('a downloaded case runs offline and search does not give away its ending', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo case: a bicycle that is hard to pedal' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo case: a bicycle that is hard to pedal' })).toBeVisible();

  const search = async (words: string) => {
    await ready(page, 'search/');
    await page.getByText('Filters').click();
    await page.getByLabel('Type').selectOption('case');
    await page.getByLabel('Search for').fill(words);
    await page.getByRole('button', { name: 'Search', exact: true }).click();
  };
  await search('tiring');
  await expect(page.getByRole('link', { name: /Demo case/ })).toBeVisible();
  await search('puncture');
  await expect(page.getByRole('link', { name: /Demo case/ })).toHaveCount(0);
  await offline();

  await ready(page, 'demo/case/');
  await page.getByRole('button', { name: 'Show next step' }).click();
  await expect(page.getByRole('heading', { name: 'Step 2 of 5: History' })).toBeVisible();
});

test('a downloaded arena gives a test offline', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo arena' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo arena' })).toBeVisible();
  await offline();
  await ready(page, 'demo/arena/');
  await page.getByRole('button', { name: 'Quick five' }).click();
  await expect(page.getByRole('heading', { name: 'Question 1 of 5' })).toBeVisible();
});

test('a downloaded map is drawn offline', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo map' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo map' })).toBeVisible();
  await offline();
  await ready(page, 'demo/graph/');
  await page.getByRole('button', { name: 'Show map' }).click();
  await expect(page.locator('.graph-map canvas').first()).toBeVisible();
});

test('a downloaded studio lesson works offline with its picture', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo studio' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo studio' })).toBeVisible();
  await offline();
  await ready(page, 'demo/studio/');
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByText('Step 2 of 3')).toBeVisible();
  expect(await page.evaluate(async () => (await fetch('/corpus_medicus/images/demo-house.svg')).ok)).toBe(true);
});

test('a downloaded study path works offline', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo study path' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo study path' })).toBeVisible();
  await offline();
  await ready(page, 'demo/revision/');
  await expect(page.getByRole('link', { name: 'Levers and turning', exact: true })).toBeVisible();
});

test('a downloaded library works offline', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo library' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo library' })).toBeVisible();
  await offline();
  await ready(page, 'demo/subjects/');
  await expect(page.getByRole('heading', { name: 'Machines' })).toBeVisible();
});

test('a downloaded series works offline, including slices not yet seen', async ({ page }) => {
  await ready(page, 'settings/');
  await installed(page);
  await page.getByRole('button', { name: 'Download Demo series: a test object' }).click();
  await expect(page.getByRole('button', { name: 'Remove Demo series: a test object' })).toBeVisible();
  await offline();
  await ready(page, 'demo/imaging/');
  await page.getByRole('slider', { name: /Picture: slice/ }).fill('5');
  await expect(page.locator('.radiology canvas')).toHaveAttribute('data-shown', /phantom-5/);
});
