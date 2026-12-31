import { defineConfig } from '@playwright/test'

const baseURL = 'http://127.0.0.1:5187'

export default defineConfig({
  testDir: '.',
  testMatch: ['universe-preview.browser.ts', 'embed-source.browser.ts', 'planet.browser.ts'],
  workers: 1,
  // The lane plays a software-rendered world on a shared runner: a cold boot or a heavy interaction can eat
  // many seconds under load, so the setup and expect budgets are generous; the assertions are unchanged.
  timeout: 90_000,
  expect: { timeout: 25_000 },
  use: {
    baseURL,
    launchOptions: { args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: {
    command: 'pnpm exec vite --host 127.0.0.1 --port 5187 --strictPort',
    // The server's job is to serve the spine page: `/` is no longer a page of its own, so the
    // readiness probe points at the page the lane actually plays.
    url: `${baseURL}/universe-preview/`,
    reuseExistingServer: !process.env.CI,
    cwd: new URL('..', import.meta.url).pathname,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 720 } } },
    { name: 'touch', use: { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } } },
  ],
})
