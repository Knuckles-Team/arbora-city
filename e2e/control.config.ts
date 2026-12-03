import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5188'

export default defineConfig({
  testDir: '.',
  testMatch: 'control.browser.ts',
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL,
    viewport: { width: 1280, height: 720 },
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'pnpm exec vite --host 127.0.0.1 --port 5188 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    cwd: new URL('..', import.meta.url).pathname,
  },
})
