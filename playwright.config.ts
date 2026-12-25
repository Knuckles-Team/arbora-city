/**
 * @file playwright.config.ts
 * @description The browser suites that need demo data run against `pnpm dev`
 * on a free loopback port (CITY-PACKAGE-R004.4). No test intercepts a request
 * or injects a fake host for the demo path.
 */
// spec: CITY-PACKAGE-R004.4
import { launchFromEnv } from './e2e/support/renderer'
import { createServer } from 'node:net'
import { defineConfig } from '@playwright/test'

/** A free loopback port, chosen once in the runner and inherited by its workers. */
function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const probe = createServer()
    probe.once('error', reject)
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address()
      probe.close(() => {
        if (address && typeof address === 'object') resolve(address.port)
        else reject(new Error('no free port'))
      })
    })
  })
}

process.env.CITY_DEV_PORT ??= String(await freePort())
const port = Number(process.env.CITY_DEV_PORT)
const baseURL = `http://127.0.0.1:${port}`

export default defineConfig({
  testDir: 'e2e',
  testMatch: ['dev.browser.ts', 'devSandbox.browser.ts', 'play.browser.ts', 'scenarios.browser.ts', 'perf.browser.ts', 'replay.browser.ts', 'upstream.browser.ts', 'golden.browser.ts', 'effects.browser.ts', 'render.browser.ts', 'water.browser.ts', 'clusters.browser.ts', 'embed.browser.ts', 'source.browser.ts', 'camera.browser.ts'],
  workers: 1,
  timeout: 120_000,
  use: { baseURL },
  // Firefox and WebKit run only the cross-engine proofs (CITY-ARCH-R020.8, CITY-RUNTIME-R002.6); they cannot run on
  // every host, so CI runs them (the `upstream-browsers` job).
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', ...launchFromEnv() } },
    { name: 'firefox', use: { browserName: 'firefox' }, testMatch: ['upstream.browser.ts', 'embed.browser.ts', 'replay.browser.ts'] },
    { name: 'webkit', use: { browserName: 'webkit' }, testMatch: ['upstream.browser.ts', 'embed.browser.ts', 'replay.browser.ts'] },
  ],
  webServer: {
    command: `pnpm dev --port ${port}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
