/**
 * @file upstream.browser.ts
 * @description CITY-ARCH-R020.8: walk, drive and a crowd run on the upstream engines in every browser, and
 * each browser reaches the Node digest of CITY-ARCH-R020.4. The route and the scenes are the engine code of
 * `tests/support/`, imported into the page through the dev server; the engines start through the same
 * loader the runtime uses, over the built `dist/upstream/` files (`node scripts/copy-upstream.mjs`).
 * Runs in the `chromium`, `firefox` and `webkit` projects.
 */
// spec: CITY-ARCH-R020.8
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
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
  // No test header: the dev server sends the isolation headers itself (CITY-ARCH-R020.10).
  await page.goto('/city-kit/upstream/upstream.lock.json')
  const out = (await page.evaluate(`(async () => {
    const world = await import('/@fs${ROOT}/src/engine/physics/jolt/world.ts')
    const types = await import('/@fs${ROOT}/src/engine/physics/types.ts')
    const scene = await import('/@fs${ROOT}/tests/support/upstreamScene.ts')
    const wasm = await import('/@fs${ROOT}/src/engine/arch/wasm.ts')
    wasm.configureWasm({ kitBaseUrl: location.origin + '/city-kit', wasmMemoryMiB: 512, jobThreads: 2 })
    const instance = await wasm.loadUpstream('jolt')
    world.bindJolt(instance)
    const digests = []
    for (const workers of [0, 2, 4]) {
      types.PHYSICS_SETTINGS.default.workerThreads = workers
      const built = scene.buildScene(60 + workers, scene.initialState().actors)
      digests.push(scene.simStateDigest(scene.runScene(built.host, scene.initialState(), 1200)))
      built.world.dispose()
    }
    return { isolated: crossOriginIsolated, variant: instance.variant, threads: instance.threads, digests }
  })()`)) as { isolated: boolean; variant: string; threads: number; digests: string[] }
  expect(out.isolated).toBe(true)
  // The loader chose the threaded module on its own: the page is isolated and the profile asks for job threads.
  expect(out.variant).toBe('threaded')
  expect(out.threads).toBe(4)
  expect(out.digests).toEqual([fixture.jolt, fixture.jolt, fixture.jolt])
})

// spec: CITY-ARCH-R020.7, CITY-PERF-R014.1
test('phone_physics_step_under_the_cpu_throttle', async ({ page, browserName }) => {
  // The CDP CPU throttle exists in Chromium only; it is the 4 times throttle of the `phone` profile.
  test.skip(browserName !== 'chromium', 'the CPU throttle is a Chromium DevTools feature')
  test.setTimeout(600_000)
  await page.goto('/city-kit/upstream/upstream.lock.json')
  const session = await page.context().newCDPSession(page)
  await session.send('Emulation.setCPUThrottlingRate', { rate: 4 })
  // The phone profile asks for no job threads, so the single-thread module runs in any page.
  const out = (await page.evaluate(`(async () => {
    const wasm = await import('/@fs${ROOT}/src/engine/arch/wasm.ts')
    const world = await import('/@fs${ROOT}/src/engine/physics/jolt/world.ts')
    const step = await import('/@fs${ROOT}/tests/support/joltStep.ts')
    wasm.configureWasm({ kitBaseUrl: location.origin + '/city-kit', wasmMemoryMiB: 512, jobThreads: 0 })
    const t0 = performance.now()
    const instance = await wasm.loadUpstream('jolt')
    const startMs = performance.now() - t0
    world.bindJolt(instance)
    step.measureJoltStep(100, 4)
    const city = []
    const stress = []
    for (let i = 0; i < 3; i++) {
      city.push(step.measureJoltStep(37, 5))
      stress.push(step.measureJoltStep(100, 4))
    }
    return { variant: instance.variant, startMs, cityMs: Math.min(...city), stressMs: Math.min(...stress) }
  })()`)) as { variant: string; startMs: number; cityMs: number; stressMs: number }
  await session.send('Emulation.setCPUThrottlingRate', { rate: 1 })
  mkdirSync(join(ROOT, 'build', 'bench'), { recursive: true })
  writeFileSync(join(ROOT, 'build', 'bench', 'upstream-phone-browser.json'), JSON.stringify({ browser: browserName, throttle: 4, ...out }, null, 2))
  expect(out.variant).toBe('single')
  // The phone budgets of CITY-PERF-R014.1: the city scene 6.0 ms, the stress scene one frame at the 30 fps of the profile.
  expect(out.cityMs).toBeLessThanOrEqual(6.0)
  expect(out.stressMs).toBeLessThanOrEqual(33.4)
})
