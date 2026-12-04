/**
 * @file particleBudget.test.ts
 * @description CITY-PERF-R014.2, CITY-RENDER-R009.6: the particle pass at the 95th percentile on `laptop` (tier `mid`)
 * is at most 0.8 ms. `e2e/render.browser.ts::particle_cap_and_batches` measures the pass and writes
 * `build/bench/particles.json`; this test reads it and runs only in the `perf` vitest project (`pnpm run perf`, the
 * `perf` CI job), never in the browser suite or the per-commit unit suite: a timing budget depends on the host.
 */
// spec: CITY-PERF-R014.2, CITY-RENDER-R009.6
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'

const FILE = join(REPO_ROOT, 'build', 'bench', 'particles.json')
const BUDGET_MS = 0.8

describe('the particle pass budget', () => {
  // spec: CITY-RENDER-R009.6
  it('particle_pass_p95_within_budget', () => {
    const record = JSON.parse(readFileSync(FILE, 'utf8')) as { passBudgetMsP95: number; mid: { passMsP95: number } }
    expect(record.passBudgetMsP95).toBe(BUDGET_MS)
    const over = record.mid.passMsP95 - BUDGET_MS
    expect(record.mid.passMsP95, `PARTICLE_BUDGET_EXCEEDED particle pass p95 on laptop is ${over.toFixed(2)} ms over the ${BUDGET_MS} ms budget`).toBeLessThanOrEqual(BUDGET_MS)
  })
})
