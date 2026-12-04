// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `world` game system of CITY-ARCH-R014: the only system
 * that advances the simulation. It wraps the existing `tickSim` of
 * `src/engine/core/sim.ts` — the 50 ms world advance at `world.timeScale`,
 * scaled by the run's speed, applied over one step. The other systems own
 * their domain's code and do not advance the clock or the world; the step
 * of CITY-RUNTIME-R001.1 steps this system in registry order, and no other
 * code advances game state.
 *
 * Every state change goes through the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed), so the world system
 * carries no implicit state machine either.
 */
import { tickSim, world } from '../../engine/core/sim'
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'
import type { SimState, StepInput } from '../../engine/runtime/step'

export const worldLifecycle = createLifecycleMachine('world')

export const worldSystem: GameSystem = {
  id: 'world',
  init: () => {
    worldLifecycle.init()
  },
  step: (state: SimState, _inputs: readonly StepInput[], tickMs: number): void => {
    worldLifecycle.tick()
    const realS = tickMs / 1000
    const speed = state.speed ?? 1
    tickSim(world.timeScale * realS * speed, realS, realS)
  },
  get lifecycle() {
    return worldLifecycle.view()
  },
}
