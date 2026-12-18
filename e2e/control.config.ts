import { defineConfig } from '@playwright/test'
import { SOFTWARE_GL_ARGS } from '../scripts/software-gl.mjs'

const baseURL = 'http://127.0.0.1:5188'

export default defineConfig({
  testDir: '.',
  testMatch: 'control.browser.ts',
  workers: 1,
  timeout: 120_000,
  use: {
    baseURL,
    viewport: { width: 1280, height: 720 },
    launchOptions: { args: SOFTWARE_GL_ARGS },
  },
  webServer: {
    command: 'pnpm exec vite --host 127.0.0.1 --port 5188 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    cwd: new URL('..', import.meta.url).pathname,
  },
})
