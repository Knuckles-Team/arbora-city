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
