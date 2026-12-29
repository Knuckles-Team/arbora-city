/**
 * @file render.browser.ts
 * @description CITY-RENDER-R009.6: heavy rain with 30 spark bursts on each tier. The live count stays under the
 * tier cap, particles draw in at most one batch per type, and each frame's particle pass time is recorded in
 * `build/bench/particles.json`. The timing budget is not asserted here: the perf job enforces it (CITY-PERF-R014.2).
 * CITY-RENDER-R001.5: the city scene's compiled program count on the software profile, measured for
 * `build/bench/programs.json`; the perf job judges it against the budget. Chromium, software GL, the node renderer on WebGL2.
 * CITY-RENDER-R001.4: both backends render the reference cameras alike — the webgpu and webgl2 renders of the
 * 4 cameras of `e2e/cameras.json` at seed 42, the world clock held at noon, differ in fewer than 2% of pixels
 * at a per-pixel threshold of 0.1.
 * CITY-RENDER-R008.5: a street thins with distance without a pop — the browser walks the camera from 10 m to
 * 800 m and back past a street of LOD buildings: each building shows all 4 levels in order, no frame between
 * levels differs by more than 3% of pixels, and the triangle count at 800 m is under 10% of the count at 10 m.
 */
// spec: CITY-RENDER-R009.6
// spec: CITY-RENDER-R001.5
// spec: CITY-RENDER-R001.4
// spec: CITY-RENDER-R008.5
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { BUDGETS } from '../src/engine/core/budgets'
import { differingFraction } from '../kit/golden/compare.mjs'
import { openCity } from './support/openCity'
import { loadCameras } from './capture/browser'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
/** The budget the perf job enforces on the file below: the particle pass at the 95th percentile on `laptop`, whose tier is `mid` (CITY-RENDER-R009.6). */
const PASS_BUDGET_MS = 0.8
const CAPS = { low: 2000, mid: 8000, high: 20000 } as const

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-unsafe-webgpu', '--enable-features=Vulkan', '--use-vulkan=swiftshader'] } })

// spec: CITY-RENDER-R009.6
test('particle_cap_and_batches', async ({ page }) => {
  test.setTimeout(900_000)
  await page.goto('/city-kit/catalog.json')
  const results: Record<string, unknown> = {}
  for (const tier of ['low', 'mid', 'high'] as const) {
    const run = (await page.evaluate(`(async () => {
      const m = await import('/@fs${ROOT}/e2e/support/particlePage.ts')
      return await m.runParticles('webgl2', '${tier}', 256, 300)
    })()`)) as { backendActual: string; peakLive: number; drawCalls: number; typeCount: number; passMs: number[]; rendererCalls: number }
    expect(run.backendActual).toBe('webgl2')
    expect(run.peakLive, `${tier} live count`).toBeLessThanOrEqual(CAPS[tier])
    expect(run.peakLive, `${tier} the scene fills the system`).toBeGreaterThan(0)
    expect(run.drawCalls, `${tier} particle draws`).toBeLessThanOrEqual(run.typeCount)
    expect(run.rendererCalls, `${tier} renderer draw calls`).toBeLessThanOrEqual(run.typeCount)
    const sorted = [...run.passMs].sort((a, b) => a - b)
    results[tier] = { peakLive: run.peakLive, cap: CAPS[tier], drawCalls: run.drawCalls, types: run.typeCount, passMsP95: sorted[Math.floor(sorted.length * 0.95)], passMsMax: sorted[sorted.length - 1] }
  }
  mkdirSync(join(ROOT, 'build/bench'), { recursive: true })
  writeFileSync(join(ROOT, 'build/bench/particles.json'), `${JSON.stringify({ passBudgetMsP95: PASS_BUDGET_MS, ...results }, null, 2)}\n`)
  // The 0.8 ms p95 of the particle pass is enforced in the perf job (tests/perf/particleBudget.test.ts), which reads the file above.
})

// spec: CITY-RENDER-R001.5
test('city_program_count_under_budget', async ({ page }) => {
  test.setTimeout(300_000)
  // The row measures the node renderer on WebGL2; the file's WebGPU flags would otherwise let the
  // default selection pick the WebGPU backend.
  const handle = await openCity(page, { seed: 42, source: 'demo', quality: 'high', extra: { renderer: 'webgl2' } })
  // The first frames compile the programs the scene needs; poll until the count is live, then let the tier ladder settle.
  await expect.poll(async () => (await handle.getPerf()).programs, { timeout: 60_000 }).toBeGreaterThan(0)
  await page.waitForTimeout(5_000)
  const perf = (await handle.getPerf()) as { programs: number; tier: string }
  expect(perf.programs, 'the scene compiles programs').toBeGreaterThan(0)
  expect(perf.programs, `the program count stays within the budget of ${BUDGETS.programs}`).toBeLessThanOrEqual(BUDGETS.programs)
  mkdirSync(join(ROOT, 'build/bench'), { recursive: true })
  writeFileSync(join(ROOT, 'build/bench/programs.json'), `${JSON.stringify({ budget: BUDGETS.programs, tier: perf.tier, programs: perf.programs }, null, 2)}\n`)
  // The budget is enforced in the perf job (tests/perf/programBudget.test.ts), which reads the file above.
})

// spec: CITY-RENDER-R001.4
test.describe('both backends render the reference cameras', () => {
  test('both_backends_render_the_reference_cameras', async ({ browser }) => {
    test.setTimeout(900_000)
    const cameras = loadCameras()
    expect(cameras).toHaveLength(4)
    const shots: Record<string, Record<string, Buffer>> = {}
    for (const backend of ['webgpu', 'webgl2'] as const) {
      const context = await browser.newContext({ viewport: { width: 1280, height: 720 } })
      const page = await context.newPage()
      const handle = await openCity(page, { seed: 42, source: 'demo', quality: 'high', extra: { renderer: backend } })
      // Each run reports its backend, and the scene builds before a single frame is judged.
      await expect.poll(async () => (await handle.getPerf()).backend, { timeout: 60_000 }).toBe(backend)
      await expect.poll(async () => (await handle.getPerf()).programs, { timeout: 60_000 }).toBeGreaterThan(0)
      await page.waitForTimeout(3_000)
      // The world clock holds at noon through the real replay seam, so both backends judge the same state.
      await page.evaluate(`window.__cityFidelity.holdAt(${12 * 3600})`)
      const perCamera: Record<string, Buffer> = {}
      for (const cam of cameras) {
        const pose = {
          position: [cam.position.x, cam.position.y, cam.position.z],
          target: [cam.target.x, cam.target.y, cam.target.z],
          fov: cam.fov,
        }
        await page.evaluate(`window.__cityFidelity.placeCamera(${JSON.stringify(pose)})`)
        // The canvas is read mid-frame, where the WebGL buffer is still live (the frameDigest pattern).
        const dataUrl = await page.evaluate(
          () =>
            new Promise<string>((resolve, reject) => {
              requestAnimationFrame(() => {
                try {
                  const canvas = document.querySelector('canvas[data-engine]')
                  if (!canvas) throw new Error('the 3D canvas is not mounted')
                  resolve(canvas.toDataURL('image/png'))
                } catch (err) {
                  reject(err instanceof Error ? err : new Error(String(err)))
                }
              })
            }),
        )
        perCamera[cam.name] = Buffer.from(dataUrl.split(',')[1], 'base64')
      }
      shots[backend] = perCamera
      await context.close()
    }
    for (const cam of cameras) {
      const fraction = differingFraction(shots.webgl2[cam.name], shots.webgpu[cam.name], 0.1)
      expect(fraction, `${cam.name}: webgl2 against webgpu`).toBeLessThan(0.02)
    }
  })
})

// spec: CITY-RENDER-R008.5
test('lod_walk_has_no_pop', async ({ page }) => {
  test.setTimeout(900_000)
  // T-055's fixture: the embed page at seed 42. The walk itself is the page-side harness of
  // `e2e/support/lodWalkPage.ts`, which drives the landed LOD modules of R008.1 to R008.4.
  await openCity(page, { seed: 42, source: 'demo', quality: 'high', extra: { renderer: 'webgl2' } })
  const run = (await page.evaluate(`(async () => {
    const m = await import('/@fs${ROOT}/e2e/support/lodWalkPage.ts')
    return await m.runLodWalk()
  })()`)) as {
    buildings: { id: string; levels: number[] }[]
    trianglesAt10m: number
    trianglesAt800m: number
    framePairs: number
    worstFrameDiff: number
  }
  // Each building shows all 4 levels in order: its recorded level changes visit every level, and
  // consecutive changes differ by exactly one level — no level is ever skipped.
  expect(run.buildings.length, 'the walk covers the street').toBe(5)
  for (const b of run.buildings) {
    expect(new Set(b.levels), `${b.id} shows every level`).toEqual(new Set([0, 1, 2, 3]))
    for (let i = 1; i < b.levels.length; i++) {
      expect(Math.abs(b.levels[i] - b.levels[i - 1]), `${b.id} changes one level at a time`).toBe(1)
    }
  }
  // No frame between levels differs by more than 3 percent of pixels: across each level change the
  // camera is held while the 250 ms cross-fade steps, and every pair of captured frames differs in
  // at most 3% of pixels.
  expect(run.framePairs, 'frames were compared across the level changes').toBeGreaterThan(0)
  expect(run.worstFrameDiff, 'the cross-fade never pops').toBeLessThanOrEqual(0.03)
  // The triangle count at 800 m is under 10 percent of the count at 10 m: the street thins with distance.
  expect(run.trianglesAt10m, 'the near street draws triangles').toBeGreaterThan(0)
  expect(
    run.trianglesAt800m,
    `triangle count at 800 m (${run.trianglesAt800m}) under 10% of the count at 10 m (${run.trianglesAt10m})`,
  ).toBeLessThan(run.trianglesAt10m * 0.1)
})
