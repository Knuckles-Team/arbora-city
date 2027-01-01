/**
 * @file render.browser.ts
 * @description CITY-RENDER-R009.6: heavy rain with 30 spark bursts on each tier. The live count stays under the
 * tier cap, particles draw in at most one batch per type, and each frame's particle pass time is recorded in
 * `build/bench/particles.json`. The timing budget is not asserted here: the perf job enforces it (CITY-PERF-R014.2).
 * CITY-RENDER-R008.5: a street thins with distance without a pop — the browser walks the camera from 10 m to
 * 800 m and back past a street of LOD buildings: each building shows all 4 levels in order, no frame between
 * levels differs by more than 3% of pixels, and the triangle count at 800 m is under 10% of the count at 10 m.
 */
// spec: CITY-RENDER-R009.6
// spec: CITY-RENDER-R008.5
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'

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

// spec: CITY-RENDER-R008.5
test('lod_walk_has_no_pop', async ({ page }) => {
  test.setTimeout(900_000)
  // The walk is the page-side harness of
  // `e2e/support/lodWalkPage.ts`, which drives the landed LOD modules of R008.1 to R008.4.
  await page.goto('/city-kit/catalog.json')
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
