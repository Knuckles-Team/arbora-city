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
  await page.goto('/?seed=42')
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
  await page.goto('/?seed=42')
  await expect(page.getByTestId('mode-badge')).toHaveText('LIVE', { timeout: 120_000 })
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
  await page3.goto('/?seed=42')
  await expect(page3.getByTestId('mode-badge')).toHaveText('LIVE', { timeout: 120_000 })
  await expect(page3.getByTestId('demo-badge')).toBeHidden()
  const eventCalls = await page3.evaluate(() => (window as unknown as { __hostCalls?: { op: string }[] }).__hostCalls ?? [])
  expect(eventCalls.map((c) => c.op)).toContain('fleet.catalog.list')
  await context3.close()
})

// spec: CITY-PACKAGE-R001.7
/**
 * The console fills the window at every size: a 360-wide phone, a 4:3
 * tablet at 1024 by 768 and a widescreen display at 2560 by 1440. At the
 * phone size the side panels yield and the canvas fills the viewport; at
 * the wider sizes the canvas fills the stage between the panels. The
 * document never scrolls sideways.
 */
test('embed_page_fills_the_window_at_phone_tablet_and_widescreen', async ({ page }) => {
  test.setTimeout(300_000)
  const phone = { width: 360, height: 800 }
  const tablet = { width: 1024, height: 768 }
  const wide = { width: 2560, height: 1440 }
  await page.setViewportSize(phone)
  await page.goto('/?seed=42')
  // The demo boots after the 2000 ms host wait; the canvas arrives with the renderer.
  const canvas = page.locator('#city canvas[data-engine]')
  await expect(canvas).toBeAttached({ timeout: 120_000 })
  for (const size of [phone, tablet, wide]) {
    await page.setViewportSize(size)
    const measured = await page.evaluate(() => {
      const width = (selector: string) => {
        const el = document.querySelector(selector)
        return el ? el.getBoundingClientRect().width : -1
      }
      return {
        canvas: width('#city canvas[data-engine]'),
        left: width('.city-left'),
        right: width('.city-right'),
        inner: window.innerWidth,
        scroll: document.documentElement.scrollWidth,
      }
    })
    // The window is the size the test set.
    expect(measured.inner).toBe(size.width)
    // One row fills the window: canvas plus the two panels, no gap and no overflow.
    expect(measured.canvas + measured.left + measured.right).toBeCloseTo(measured.inner, 0)
    // The canvas never collapses.
    expect(measured.canvas).toBeGreaterThan(0)
    // The document holds no horizontal scroll.
    expect(measured.scroll).toBeLessThanOrEqual(measured.inner)
    // At the phone size the panels yield and the canvas fills the viewport.
    if (size === phone) {
      expect(measured.left).toBe(0)
      expect(measured.right).toBe(0)
      expect(measured.canvas).toBeCloseTo(measured.inner, 0)
    }
  }
})
