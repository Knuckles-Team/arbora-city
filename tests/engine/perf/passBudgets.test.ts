/**
 * @file passBudgets.test.ts
 * @description CITY-PERF-R010.1: the eight per-pass budgets of the integrated-graphics reference sum to
 * the 8.3 ms frame target; the timer's vocabulary is exactly the budget table's keys; and every
 * `passTimer.begin`/`end` call site in the engine tags one of the eight names.
 */
// spec: CITY-PERF-R010.1
import { globSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { BUDGETS } from '../../../src/engine/core/budgets'
import { PASS_NAMES, createPassTimer, passTimer } from '../../../src/engine/core/passTimer'
import { REPO_ROOT } from '../../support/kit'

describe('the per-pass budgets', () => {
  // spec: CITY-PERF-R010.1
  it('budgets_sum_to_the_frame_target', () => {
    const budgets = BUDGETS.passBudgetsMs
    expect(Object.keys(budgets)).toHaveLength(8)
    const sum = Object.values(budgets).reduce((a, b) => a + b, 0)
    expect(sum).toBeCloseTo(8.3, 6)

    // The timer's vocabulary is exactly the budget table's keys.
    expect([...PASS_NAMES].sort()).toEqual(Object.keys(budgets).sort())

    // The percentiles report the recorded samples, not the ring's padding: three tagged
    // spans of 5, 2 and 11 ms on an injectable clock give p50 = 5 and p99 = 11.
    let fakeNow = 0
    const timer = createPassTimer(() => fakeNow)
    timer.begin('opaque')
    fakeNow = 5
    timer.end('opaque')
    timer.begin('opaque')
    fakeNow = 7
    timer.end('opaque')
    timer.begin('opaque')
    fakeNow = 18
    timer.end('opaque')
    expect(timer.latest('opaque')).toBe(11)
    expect(timer.p50('opaque')).toBe(5)
    expect(timer.p99('opaque')).toBe(11)

    // The singleton records what it is given: a tagged span lands in the ring.
    passTimer.reset()
    expect(passTimer.p50('opaque')).toBeNull()
    passTimer.begin('opaque')
    passTimer.end('opaque')
    expect(passTimer.latest('opaque')).not.toBeNull()
    expect(passTimer.p50('opaque')).toBeGreaterThanOrEqual(0)
    passTimer.reset()

    // Every passTimer call site in the engine tags one of the eight names.
    const used = new Set<string>()
    for (const file of globSync('src/engine/**/*.ts', { cwd: REPO_ROOT })) {
      const src = readFileSync(join(REPO_ROOT, file), 'utf8')
      for (const m of src.matchAll(/passTimer\.(?:begin|end)\(\s*'([^']+)'\s*\)/g)) used.add(m[1])
    }
    expect(used.size, 'the renderer tags its passes').toBeGreaterThan(0)
    for (const name of used) expect(PASS_NAMES).toContain(name)
  })
})
