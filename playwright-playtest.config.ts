import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/playtest-scenarios',
  timeout: 60_000,
  retries: 0,
  workers: 1,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report' }]],
});
