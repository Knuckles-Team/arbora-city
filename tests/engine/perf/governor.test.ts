// spec: CITY-PERF-R019.2
/**
 * @file governor.test.ts
 * @description CITY-PERF-R019.2: the quality governor reads the GPU time
 * of the last 30 frames; when the p95 passes 95 percent of the 8.33 ms
 * target it goes one step down the fixed list, and when the p95 stays
 * below 75 percent for 5 s it goes one step up. A load of 120 percent
 * steps down until it fits; a load that swings by 10 percent causes at
 * most 1 step for each 5 s; the simulation digest is equal at the first
 * and the last step.
 */
import { describe, expect, it } from 'vitest'
import { GOVERNOR_STEPS, GOVERNOR_TARGET_MS, createGovernorState, governorStep } from '../../../src/engine/core/governor'
import { NumberRing } from '../../../src/engine/core/perf'
import { resetSim, world } from '../../../src/engine/core/sim'

describe('quality governor', () => {
  // spec: CITY-PERF-R019.2
  it('steps_down_up_and_never_oscillates', () => {
    // The target is R019.1's frame: the shares add up to 8.33 ms. The
    // steps are fixed and lower one thing each, in this order.
    expect(GOVERNOR_TARGET_MS).toBe(8.33)
    expect(GOVERNOR_STEPS).toEqual(['volume records', 'cloud steps', 'plant density beyond 200 m', 'bounce lights', 'splat size limit', 'internal height'])

    // The simulation digest: no step touches the simulation.
    resetSim()
    const simDigest = (): string =>
      JSON.stringify({
        day: world.day,
        clock: world.clock,
        absGameS: world.absGameS,
        characters: world.characters.length,
        buildings: Object.keys(world.buildings).length,
        plots: world.plots.length,
        homes: world.homes.length,
      })
    const digestBefore = simDigest()

    // A load of 120 percent steps down until it fits: every step lowers
    // the load by 10 percent — quality down, GPU time down — and the
    // governor steps down while the p95 passes 95 percent of the target.
    const state = createGovernorState()
    let nowMs = 0
    let digestAtFirstStep: string | null = null
    for (let frame = 0; frame < 900; frame++) {
      nowMs += 1000 / 60
      const stepsBefore = state.steps
      governorStep(state, (1.2 - 0.1 * state.steps) * GOVERNOR_TARGET_MS, nowMs)
      if (state.steps !== stepsBefore && digestAtFirstStep === null) digestAtFirstStep = simDigest()
    }
    // 120, 110 and 100 percent pass the band; 90 percent fits (and stays
    // above the 75 percent floor, so no step up): three steps down.
    expect(state.steps).toBe(3)
    expect(state.phase).toBe('lowered')

    // A load that swings by 10 percent causes at most 1 step for each 5 s.
    const swing = createGovernorState()
    let swingMs = 0
    let transitions = 0
    let stepsSeen = swing.steps
    for (let frame = 0; frame < 3300; frame++) {
      swingMs += 1000 / 60
      const load = (Math.floor(swingMs / 6000) % 2 === 0 ? 1.2 : 0.7) * GOVERNOR_TARGET_MS
      governorStep(swing, load, swingMs)
      if (swing.steps !== stepsSeen) {
        transitions += 1
        stepsSeen = swing.steps
      }
    }
    // 55 s of swing: at most one step for each 5 s.
    expect(transitions).toBeLessThanOrEqual(12)

    // The simulation digest is equal at the first and the last step.
    expect(digestAtFirstStep).not.toBeNull()
    expect(simDigest()).toBe(digestBefore)

    // An illegal state refuses with GOVERNOR_STATE_ILLEGAL: a phase that
    // disagrees with the steps.
    expect(() => governorStep({ phase: 'full', steps: 3, window: new NumberRing(30), underSinceMs: null, lastStepMs: null }, 8, 0)).toThrow('GOVERNOR_STATE_ILLEGAL')

    // At the floor the frame is still late: the governor stays — an
    // illegal pair never fires. At full the frame is fast: it stays.
    const floored = createGovernorState()
    floored.phase = 'floor'
    floored.steps = 6
    for (let frame = 0; frame < 40; frame++) governorStep(floored, 1.2 * GOVERNOR_TARGET_MS, frame * 1000)
    expect(floored.steps).toBe(6)
    const full = createGovernorState()
    for (let frame = 0; frame < 40; frame++) governorStep(full, 0.5 * GOVERNOR_TARGET_MS, frame * 1000)
    expect(full.steps).toBe(0)
  })
})
