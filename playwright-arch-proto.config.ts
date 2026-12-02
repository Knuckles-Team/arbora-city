/**
 * Playwright configuration for arch-proto-browser tests.
 *
 * Tests WebGL/WebAudio capabilities using headless Chrome.
 */
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/arch-proto-browser',
  testMatch: '**/*.test.ts',
  timeout: 60_000,
  workers: 1,
  retries: 0,
  use: {
    headless: true,
    browserName: 'chromium',
    launchOptions: {
      args: [],
    },
    actionTimeout: 10_000,
    navigationTimeout: 15_000,
  },
  reporter: 'list',
});
