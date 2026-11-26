import { defineConfig } from '@playwright/test';

const port = process.env.NEURO_DEV_SERVER === '1' ? 5173 : 4173;
const url = 'http://127.0.0.1:' + port;

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  workers: 2,
  timeout: 55000,
  expect: { timeout: 7000 },
  use: {
    baseURL: url,
    channel: process.env.NEURO_BROWSER,
    viewport: { width: 1366, height: 768 },
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'npm run ' + (port === 5173 ? 'dev' : 'preview') + ' -- --port ' + port + ' --strictPort',
    url,
    reuseExistingServer: true,
    timeout: 20000,
  },
});
