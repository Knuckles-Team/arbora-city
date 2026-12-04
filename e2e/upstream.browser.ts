/**
 * @file upstream.browser.ts
 * @description CITY-ARCH-R020.8: walk, drive and a crowd run on the upstream engines in every browser, and
 * each browser reaches the Node digest of CITY-ARCH-R020.4. The route and the scenes are the engine code of
 * `tests/support/`, imported into the page through the dev server; the engines start through the same
 * loader the runtime uses, over the built `dist/upstream/` files (`node scripts/copy-upstream.mjs`).
 * Runs in the `chromium`, `firefox` and `webkit` projects.
 */
// spec: CITY-ARCH-R020.8
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')

// spec: CITY-ARCH-R020.8
test('walk_drive_and_crowd_on_upstream_engines', async ({ page }) => {
  test.setTimeout(600_000)
  const fixture = JSON.parse(readFileSync(join(ROOT, 'tests/fixtures/upstream-digest.json'), 'utf8')) as { tick: number; jolt: string; recast: string; full: string }
  // A same-origin page that boots nothing; the modules load through the dev server.
  await page.goto('/city-kit/upstream/upstream.lock.json')
  const result = await page.evaluate(`(async () => {
    const wasm = await import('/@fs${ROOT}/src/engine/arch/wasm.ts')
    const engines = await import('/@fs${ROOT}/src/engine/arch/engines.ts')
    wasm.configureWasm({ kitBaseUrl: location.origin + '/city-kit', wasmMemoryMiB: 512 })
    const refusals = await engines.startEngines()
    if (refusals.length) return { refusals }
    const run = await import('/@fs${ROOT}/tests/support/upstreamBrowserRun.ts')
    return { refusals, run: run.browserRun() }
  })()`) as { refusals: unknown[]; run?: { route: { walkerZ: number; walkerLastSecondM: number; driveSeconds: number | null; minCitizenGapM: number }; jolt: string; recast: string; full: string; tick: number } }

  expect(result.refusals).toEqual([])
  const run = result.run!
  // The walker stops at the wall; the car covers 200 m; no two citizens overlap.
  expect(run.route.walkerZ).toBeGreaterThan(8.5)
  expect(run.route.walkerZ).toBeLessThan(9.5)
  expect(run.route.walkerLastSecondM).toBeLessThan(0.05)
  expect(run.route.driveSeconds).not.toBeNull()
  expect(run.route.minCitizenGapM).toBeGreaterThan(0.2)
  // The digest at tick 1200 equals the Node fixture in this browser.
  expect(run.tick).toBe(fixture.tick)
  expect(run.jolt).toBe(fixture.jolt)
  expect(run.recast).toBe(fixture.recast)
  expect(run.full).toBe(fixture.full)
})

// spec: CITY-ARCH-R020.4
test('threaded_jolt_reaches_the_digest_in_an_isolated_page', async ({ page, browserName }) => {
  // The threaded build uses shared memory and worker threads, which WebKit does not support for this module.
  test.skip(browserName === 'webkit', 'the threaded build does not run in WebKit')
  test.setTimeout(600_000)
  const fixture = JSON.parse(readFileSync(join(ROOT, 'tests/fixtures/upstream-digest.json'), 'utf8')) as { jolt: string }
  // The page must be cross-origin isolated: both headers on the document and on the worker script.
  await page.route('**/*', async (route) => {
    const response = await route.fetch()
    await route.fulfill({
      response,
      headers: { ...response.headers(), 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp', 'cross-origin-resource-policy': 'same-origin' },
    })
  })
  await page.goto('/city-kit/upstream/upstream.lock.json')
  const out = (await page.evaluate(`(async () => {
    const world = await import('/@fs${ROOT}/src/engine/physics/jolt/world.ts')
    const types = await import('/@fs${ROOT}/src/engine/physics/types.ts')
    const scene = await import('/@fs${ROOT}/tests/support/upstreamScene.ts')
    const start = (await import('/@fs${ROOT}/node_modules/jolt-physics/dist/jolt-physics.multithread.wasm.js')).default
    world.bindJolt({ id: 'jolt', handle: await start(), memoryBytes: 0 })
    const digests = []
    for (const workers of [0, 2, 4]) {
      types.PHYSICS_SETTINGS.default.workerThreads = workers
      const built = scene.buildScene(60 + workers, scene.initialState().actors)
      digests.push(scene.simStateDigest(scene.runScene(built.host, scene.initialState(), 1200)))
      built.world.dispose()
    }
    return { isolated: crossOriginIsolated, digests }
  })()`)) as { isolated: boolean; digests: string[] }
  expect(out.isolated).toBe(true)
  expect(out.digests).toEqual([fixture.jolt, fixture.jolt, fixture.jolt])
})
