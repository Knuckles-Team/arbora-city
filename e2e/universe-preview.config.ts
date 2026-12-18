import { defineConfig } from '@playwright/test'
import { SOFTWARE_GL_ARGS } from '../scripts/software-gl.mjs'

const baseURL = 'http://127.0.0.1:5187'

export default defineConfig({
  testDir: '.',
  testMatch: ['universe-preview.browser.ts', 'embed-source.browser.ts', 'planet.browser.ts'],
  workers: 2,
  use: {
    baseURL,
    launchOptions: { args: SOFTWARE_GL_ARGS },
  },
  webServer: {
    command: 'pnpm exec vite --host 127.0.0.1 --port 5187 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    cwd: new URL('..', import.meta.url).pathname,
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 720 } } },
    { name: 'touch', use: { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } } },
  ],
})
