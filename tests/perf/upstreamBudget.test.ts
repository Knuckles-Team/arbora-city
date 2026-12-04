/**
 * @file upstreamBudget.test.ts
 * @description CITY-PERF-R014.2: a measured engine number over its budget fails the perf job with
 * `UPSTREAM_BUDGET_EXCEEDED`. It reads `build/bench/upstream.json`, which `tests/bench/upstream.bench.ts` writes,
 * and runs only in the `perf` vitest project (`pnpm run perf`, the `perf` CI job), never in the per-commit unit
 * suite: a timing budget depends on the host. The numbers are the table of CITY-PERF-R014.1 until `PROFILES` exists.
 */
// spec: CITY-PERF-R014.2
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { REPO_ROOT } from '../support/kit'
import type { UpstreamRecord } from '../bench/upstream.bench'

/** Where the bench writes its record (imported as a type only: importing the bench file would run it). */
const BENCH_FILE = join(REPO_ROOT, 'build', 'bench', 'upstream.json')

/** The budgets of CITY-PERF-R014.1 per profile. `citySingleMs` is the single-thread fallback of the `laptop` city scene. */
const BUDGETS = {
  laptop: { wasmBrotliKiB: 1536, startMs: 250, wasmMemoryMiB: 160, cityMs: 2.0, citySingleMs: 2.5, stressMs: 6.0, crowdMs: 3.0, tileMs: 250 },
  phone: { wasmBrotliKiB: 1536, startMs: 600, wasmMemoryMiB: 96, cityMs: 6.0, citySingleMs: 6.0, stressMs: 33.4, crowdMs: 4.0, tileMs: 1000 },
} as const

interface Breach {
  engine: string
  profile: string
  field: string
  value: number
  budget: number
}

/** Every breach of the budgets in a record set; empty when all hold. */
export const budgetBreaches = (records: UpstreamRecord[]): Breach[] => {
  const out: Breach[] = []
  const check = (r: UpstreamRecord, field: string, value: number | undefined, budget: number): void => {
    if (value === undefined || !(value <= budget)) out.push({ engine: r.engine, profile: r.profile, field, value: value ?? Number.NaN, budget })
  }
  const wasmKiB = (profile: string): number => records.filter((r) => r.profile === profile).reduce((sum, r) => sum + r.brotliBytes, 0) / 1024
  for (const r of records) {
    const b = BUDGETS[r.profile]
    check(r, 'startMs', r.startMs, b.startMs)
    check(r, 'memoryMiB', r.memoryMiB, b.wasmMemoryMiB)
    if (r.engine === 'jolt') {
      check(r, 'physicsTickMs (single-thread)', r.stepMs, b.citySingleMs)
      check(r, 'stressTickMs', r.stressStepMs, b.stressMs)
      if (r.profile === 'laptop') {
        const threaded = r.threaded?.find((t) => t.workers === 2)
        check(r, 'physicsTickMs (threaded)', threaded?.cityStepMs, b.cityMs)
        check(r, 'stressTickMs (threaded)', threaded?.stepMs, b.stressMs)
      }
    } else {
      check(r, 'crowdTickMs', r.stepMs, b.crowdMs)
      check(r, 'navTileBuildMs', r.tileBuildMs, b.tileMs)
    }
    if (r.engine === 'jolt') check(r, 'wasmBrotliKiB (both engines)', wasmKiB(r.profile), b.wasmBrotliKiB)
  }
  return out
}

describe('the upstream budgets', () => {
  // spec: CITY-PERF-R014.2
  it('measured_values_within_profile_budgets', () => {
    const records = JSON.parse(readFileSync(BENCH_FILE, 'utf8')) as UpstreamRecord[]
    expect(records.length, 'run the bench first: pnpm run perf').toBeGreaterThan(0)
    expect(budgetBreaches(records), 'UPSTREAM_BUDGET_EXCEEDED').toEqual([])
  })

  // spec: CITY-PERF-R014.2
  it('a value over its budget names the field', () => {
    const records = JSON.parse(readFileSync(BENCH_FILE, 'utf8')) as UpstreamRecord[]
    const bad = records.map((r) => (r.engine === 'recast' && r.profile === 'laptop' ? { ...r, stepMs: 5.0 } : r))
    expect(budgetBreaches(bad)).toContainEqual({ engine: 'recast', profile: 'laptop', field: 'crowdTickMs', value: 5.0, budget: 3.0 })
  })
})
