import { defineConfig } from '@playwright/test';

const url = process.env['SMOKE_URL'];
if (!url) throw new Error('Set SMOKE_URL to the address of the published site, ending in /.');
const executablePath = process.env['CHROME_PATH'];

export default defineConfig({
  testDir: 'tests/smoke',
  forbidOnly: true,
  // A new deployment can take a short while to reach every server.
  retries: 2,
  use: { baseURL: url, viewport: { width: 360, height: 740 }, launchOptions: executablePath ? { executablePath } : {} },
});
