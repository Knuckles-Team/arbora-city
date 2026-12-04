/**
 * @file upstreamBudget.test.ts
 * @description CITY-PERF-R014.2: CI fails when a measured upstream engine number exceeds its profile budget.
 * It reads `build/bench/upstream.json` (written by `tests/bench/upstream.bench.ts`, CITY-ARCH-R020.7) and
 * compares each value with `PROFILES[profile].upstream`. The budgets are the fixed numbers of CITY-PERF-R014.1.
 */
// spec: CITY-PERF-R014.2
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { PROFILES, type ProfileName, type UpstreamBudget } from '../../../src/engine/arch/profiles'
import { REPO_ROOT } from '../../support/kit'

export interface BenchRow {
  profile: ProfileName
  engine: 'jolt' | 'recast'
  brotliBytes: number
  startMs: number
  memoryMiB: number
  stepMs: number
  load: number
  tileBuildMs?: number
}

export interface Violation {
  engine: string
  profile: string
  field: string
  value: number
  budget: number
}

/** Every measured value over its budget. A `phone` or `laptop` row not in the table is a violation of nothing. */
export function violations(rows: readonly BenchRow[], budgets: Readonly<Record<ProfileName, { upstream: UpstreamBudget }>> = PROFILES): Violation[] {
  const out: Violation[] = []
  const check = (row: BenchRow, field: keyof UpstreamBudget, value: number | undefined): void => {
    if (value === undefined) return
    const budget = budgets[row.profile].upstream[field]
    if (value > budget) out.push({ engine: row.engine, profile: row.profile, field, value, budget })
  }
  for (const row of rows) {
    check(row, 'startMs', row.startMs)
    check(row, 'wasmMemoryMiB', row.memoryMiB)
    check(row, row.engine === 'jolt' ? 'physicsTickMs' : 'crowdTickMs', row.stepMs)
    check(row, 'navTileBuildMs', row.tileBuildMs)
  }
  for (const profile of new Set(rows.map((r) => r.profile))) {
    // both engines' wasm together, in KiB
    const bytes = rows.filter((r) => r.profile === profile).reduce((sum, r) => sum + r.brotliBytes, 0)
    const kib = Math.round((bytes / 1024) * 10) / 10
    if (kib > budgets[profile].upstream.wasmBrotliKiB) out.push({ engine: 'both', profile, field: 'wasmBrotliKiB', value: kib, budget: budgets[profile].upstream.wasmBrotliKiB })
  }
  return out
}

const message = (v: Violation): string => `UPSTREAM_BUDGET_EXCEEDED ${JSON.stringify(v)}`

describe('CITY-PERF-R014.2 upstream budgets', () => {
  it('measured_values_within_profile_budgets', () => {
    const file = join(REPO_ROOT, 'build/bench/upstream.json')
    expect(existsSync(file), 'BENCH_MISSING: run the upstream bench (CITY-ARCH-R020.7) first').toBe(true)
    const rows = JSON.parse(readFileSync(file, 'utf8')) as BenchRow[]
    expect(new Set(rows.map((r) => r.profile))).toEqual(new Set(['laptop', 'phone']))
    expect(violations(rows).map(message)).toEqual([])
  })

  it('a_value_over_its_budget_fails_naming_the_field', () => {
    const rows: BenchRow[] = [{ profile: 'laptop', engine: 'recast', brotliBytes: 1024, startMs: 10, memoryMiB: 64, stepMs: 5.0, load: 2000, tileBuildMs: 100 }]
    const v = violations(rows)
    expect(v).toEqual([{ engine: 'recast', profile: 'laptop', field: 'crowdTickMs', value: 5.0, budget: 3.0 }])
    expect(message(v[0])).toContain('UPSTREAM_BUDGET_EXCEEDED')
    expect(violations([{ ...rows[0], stepMs: 2.9 }])).toEqual([])
    // two engines together over the download budget
    const big = [
      { ...rows[0], stepMs: 1, engine: 'jolt' as const, brotliBytes: 1024 * 1024 },
      { ...rows[0], stepMs: 1, brotliBytes: 600 * 1024 },
    ]
    expect(violations(big).map((x) => x.field)).toEqual(['wasmBrotliKiB'])
  })
})

// spec: CITY-PERF-R014.3
describe('CITY-PERF-R014.3 the crowd cap is fixed per session', () => {
  it('crowd_cap_comes_from_the_log_header', async () => {
    const { vi } = await import('vitest')
    vi.resetModules()
    const made: { crowdAgents?: number }[] = []
    vi.doMock('../../../src/engine/nav/recast/navWorld', () => ({
      createNavWorld: (options: { limits?: { crowdAgents: number } } = {}) => {
        const limits = options.limits ?? { crowdAgents: 2000 }
        made.push(limits)
        return { limits }
      },
    }))
    vi.doMock('../../../src/engine/physics/jolt/world', () => ({ createPhysicsWorld: () => ({}), stepPhysics: () => undefined, bindJolt: () => undefined }))
    vi.doMock('../../../src/engine/core/crowd', async (importOriginal) => ({ ...(await importOriginal<object>()), bindCrowd: () => undefined }))
    const { createSimHost } = await import('../../../src/engine/runtime/sim.worker')
    const { InputLog } = await import('../../../src/engine/runtime/inputLog')
    const { PROFILES: profiles } = await import('../../../src/engine/arch/profiles')

    // a phone session writes its cap into the header; the worker that replays it on a laptop uses that cap
    const phoneLog = new InputLog({ header: { profile: 'phone', crowdAgents: profiles.phone.upstream.crowdAgents } })
    expect(phoneLog.header).toEqual({ profile: 'phone', crowdAgents: 500 })
    expect(Object.isFrozen(phoneLog.header)).toBe(true)
    const noRefusals = { loadEngines: async () => [] }
    const host = createSimHost(() => undefined, { ...noRefusals, makeHost: () => ({ actors: [], worlds: [] }) })
    await host.handle({ type: 'init', seed: 1, mode: 'demo', startTimeS: 0, speed: 1, crowdAgents: phoneLog.header!.crowdAgents })
    expect(made.at(-1)!.crowdAgents).toBe(500)
    // a log with no header (an older bundle) keeps the laptop cap, and the laptop profile alone writes 2000
    await createSimHost(() => undefined, { ...noRefusals, makeHost: () => ({ actors: [], worlds: [] }) }).handle({ type: 'init', seed: 1, mode: 'demo', startTimeS: 0, speed: 1 })
    expect(made.at(-1)!.crowdAgents).toBe(2000)
    expect(profiles.laptop.upstream.crowdAgents).toBe(2000)
    // the tier controller writes render work only: no command of the worker carries a crowd number but `init`
    const { readFileSync } = await import('node:fs')
    const tier = readFileSync(join(REPO_ROOT, 'src/engine/core/fidelity.ts'), 'utf8')
    expect(tier).not.toMatch(/crowdAgents|upstream\.crowd/)
    vi.resetModules()
  })
})
