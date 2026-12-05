/**
 * @file render.browser.ts
 * @description CITY-RENDER-R009.6: heavy rain with 30 spark bursts on each tier. The live count stays under the
 * tier cap, particles draw in at most one batch per type, and each frame's particle pass time is recorded in
 * `build/bench/particles.json`. The timing budget is not asserted here: the perf job enforces it (CITY-PERF-R014.2).
 * CITY-RENDER-R001.5: the city scene's compiled program count on the software profile, measured for
 * `build/bench/programs.json`; the perf job judges it against the budget. Chromium, software GL, the node renderer on WebGL2.
 */
// spec: CITY-RENDER-R009.6
// spec: CITY-RENDER-R001.5
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { expect, test } from '@playwright/test'
import { BUDGETS } from '../src/engine/core/budgets'
import { openCity } from './support/openCity'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
/** The budget the perf job enforces on the file below: the particle pass at the 95th percentile on `laptop`, whose tier is `mid` (CITY-RENDER-R009.6). */
const PASS_BUDGET_MS = 0.8
const CAPS = { low: 2000, mid: 8000, high: 20000 } as const

test.use({ launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] } })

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
  const handle = await openCity(page, { seed: 42, source: 'demo', quality: 'high' })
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
