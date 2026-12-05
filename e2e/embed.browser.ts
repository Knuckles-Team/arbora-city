/**
 * @file embed.browser.ts
 * @description CITY-ARCH-R020.10: a page that is not cross-origin isolated runs the single-thread Jolt module,
 * even when the profile asks for job threads, and the started instance records `variant` `single`.
 */
// spec: CITY-ARCH-R020.10
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// spec: CITY-ARCH-R020.10
test('embed_without_isolation_runs_single_thread', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'WebKit runs no threaded build, so it always takes the single-thread path')
  test.setTimeout(300_000)
  // A host that sends no isolation headers: strip what the dev server adds.
  await page.route('**/*', async (route) => {
    const response = await route.fetch()
    const headers = { ...response.headers() }
    for (const name of ['cross-origin-opener-policy', 'cross-origin-embedder-policy', 'cross-origin-resource-policy']) delete headers[name]
    await route.fulfill({ response, headers })
  })
  await page.goto('/city-kit/upstream/upstream.lock.json')
  const out = (await page.evaluate(`(async () => {
    const wasm = await import('/@fs${ROOT}/src/engine/arch/wasm.ts')
    wasm.configureWasm({ kitBaseUrl: location.origin + '/city-kit', wasmMemoryMiB: 512, jobThreads: 2 })
    const instance = await wasm.loadUpstream('jolt')
    return { isolated: crossOriginIsolated, variant: instance.variant, threads: instance.threads }
  })()`)) as { isolated: boolean; variant: string; threads: number }
  expect(out.isolated).toBe(false)
  expect(out.variant).toBe('single')
  expect(out.threads).toBe(0)
})

// spec: CITY-PACKAGE-R001.5
/**
 * The embed page boots from an injected host or the demo: the first run shows
 * the DEMO badge after the 2000 ms host wait; the second run injects the stub
 * transport before load and the third sends it as the `arbora-city:host` event
 * after 500 ms; both live runs call the stub transport with
 * `fleet.catalog.list` and show the LIVE badge.
 */
test('embed_page_boots_demo_without_host_and_live_with_injected_transport', async ({ page }) => {
  test.setTimeout(300_000)

  // Run 1: no host at all -- the page waits 2000 ms and boots the demo.
  await page.goto('/')
  await expect(page.getByTestId('demo-badge')).toBeVisible({ timeout: 30_000 })
  await expect(page.getByTestId('mode-badge')).toHaveText('SIMULATED')

  // The stub host the injected runs use: it records every operation.
  const stubHostScript = `
    const w = window
    w.__hostCalls = []
    w.__makeStubHost = () => ({
      kitBaseUrl: '/city-kit',
      transport: {
        invoke: async (op, params) => {
          w.__hostCalls.push({ op, params })
          if (op === 'fleet.catalog.list') return { servers: [], next_cursor: null }
          if (op === 'fleet.city.edit_layer.get') return null
          throw new Error('stub transport refused ' + op)
        },
      },
    })
  `

  // Run 2: the host object is present at load.
  await page.addInitScript(stubHostScript)
  await page.addInitScript(`window.arboraCityHost = window.__makeStubHost()`)
  await page.goto('/')
  await expect(page.getByTestId('mode-badge')).toHaveText('LIVE', { timeout: 30_000 })
  await expect(page.getByTestId('demo-badge')).toBeHidden()
  const liveCalls = await page.evaluate(() => (window as unknown as { __hostCalls?: { op: string }[] }).__hostCalls ?? [])
  expect(liveCalls.map((c) => c.op)).toContain('fleet.catalog.list')

  // Run 3: the host arrives as the `arbora-city:host` event after 500 ms.
  // A fresh context keeps run 2's injected host from leaking in.
  const context3 = await page.context().browser()?.newContext()
  if (!context3) throw new Error('no browser context')
  const page3 = await context3.newPage()
  await page3.addInitScript(stubHostScript)
  await page3.addInitScript(`
    const host = window.__makeStubHost()
    setTimeout(() => window.dispatchEvent(new CustomEvent('arbora-city:host', { detail: host })), 500)
  `)
  await page3.goto('/')
  await expect(page3.getByTestId('mode-badge')).toHaveText('LIVE', { timeout: 30_000 })
  await expect(page3.getByTestId('demo-badge')).toBeHidden()
  const eventCalls = await page3.evaluate(() => (window as unknown as { __hostCalls?: { op: string }[] }).__hostCalls ?? [])
  expect(eventCalls.map((c) => c.op)).toContain('fleet.catalog.list')
  await context3.close()
})
