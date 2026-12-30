// spec: CITY-PERF-R010.4
/**
 * @file memory.test.ts
 * @description CITY-PERF-R010.4: a depth target counts 4 bytes per texel
 * when its format is unknown, so the shadow maps of CITY-PERF-R010.2 read
 * 0, 8 and 48 MB at `low`, `medium` and `high`; a 600 MB fixture at
 * `medium` shrinks the chunk load radius once and emits one `perf.memory`
 * with the measured and the budget values, and 30 s under 80% of the
 * budget grows the radius back.
 */
import { describe, expect, it } from 'vitest'
import { memoryBudgetMB } from '../../../src/engine/core/budgets'
import { configureShadows } from '../../../src/engine/core/render3d/shadows'
import { checkMemory, createMemoryRadiusState, depthTargetMB, shadowMemoryMB, type PerfMemoryEvent } from '../../../src/engine/core/perf'

/** A recording emitter: the check emits, the test asserts. */
function memoryCollector(): { events: Array<[string, PerfMemoryEvent]>; emit: (event: 'perf.memory', payload: PerfMemoryEvent) => void } {
  const events: Array<[string, PerfMemoryEvent]> = []
  return { events, emit: (event, payload) => { events.push([event, payload]) } }
}

describe('memory budgets per tier', () => {
  // spec: CITY-PERF-R010.4
  it('over_budget_shrinks_the_radius', () => {
    // The budget table: GPU 256, 512 and 1024, JS heap 256, 384 and 512
    // for `low`, `medium` and `high`.
    expect(memoryBudgetMB).toEqual({
      low: { gpu: 256, heap: 256 },
      medium: { gpu: 512, heap: 384 },
      high: { gpu: 1024, heap: 512 },
    })

    // A depth target counts 4 bytes per texel when its format is unknown.
    expect(depthTargetMB(1024, 1024)).toBe(4)
    expect(depthTargetMB(1024, 1024, 2)).toBe(2)

    // The shadow maps of R010.2: 0 MB at `low`, 8 MB at `medium`
    // (2 x 1024 square at 32 bits) and 48 MB at `high`
    // (3 x 2048 square at 32 bits).
    expect(shadowMemoryMB(configureShadows('low', 0.1))).toBe(0)
    expect(shadowMemoryMB(configureShadows('medium', 0.1))).toBe(8)
    expect(shadowMemoryMB(configureShadows('high', 0.1))).toBe(48)

    // A 600 MB fixture at `medium` (GPU budget 512): the radius shrinks
    // once — from R003's medium base of 3 to 2 — and one `perf.memory`
    // reports the measured and the budget values.
    const fixture = memoryCollector()
    let state = createMemoryRadiusState(3)
    state = checkMemory(state, 'medium', 600, 0, fixture.emit)
    expect(state.radius).toBe(2)
    expect(fixture.events).toHaveLength(1)
    expect(fixture.events[0]).toEqual(['perf.memory', { measuredMB: 600, budgetMB: 512, radius: 2 }])

    // Over budget at the floor: the radius shrinks to at least 1 and the
    // event still reports.
    const floored = memoryCollector()
    let floor = createMemoryRadiusState(1)
    floor = checkMemory(floor, 'medium', 600, 0, floored.emit)
    expect(floor.radius).toBe(1)
    expect(floored.events).toHaveLength(1)

    // 30 s at 70% of the budget (358.4 MB, under 80% of 512) grows the
    // radius back — and no event fires on the way back.
    const under = 512 * 0.7
    state = checkMemory(state, 'medium', under, 0, fixture.emit)
    expect(state.radius).toBe(2)
    state = checkMemory(state, 'medium', under, 30_000, fixture.emit)
    expect(state.radius).toBe(3)
    expect(fixture.events).toHaveLength(1)

    // The radius grows back to its base, never past it.
    state = checkMemory(state, 'medium', under, 60_000, fixture.emit)
    state = checkMemory(state, 'medium', under, 90_000, fixture.emit)
    expect(state.radius).toBe(3)
  })
})
