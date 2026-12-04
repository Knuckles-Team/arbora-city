// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `progression` game system of CITY-ARCH-R014.
 * The progression game system: goals, quests and advancement of src/game/progression/. It owns no per-tick sim behavior yet; the goal machinery stays in src/engine/core/competency.ts.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const progressionLifecycle = createLifecycleMachine('progression')

export const progressionSystem: GameSystem = {
  id: 'progression',
  init: () => {
    progressionLifecycle.init()
  },
  step: () => {
    progressionLifecycle.tick()
  },
  get lifecycle() {
    return progressionLifecycle.view()
  },
}
