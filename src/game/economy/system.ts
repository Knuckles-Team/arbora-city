// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `economy` game system of CITY-ARCH-R014.
 * The economy game system: the shops, prices and trade of src/game/economy/. It owns no per-tick sim behavior yet; the economy rolls through src/engine/core/economy.ts inside the sim step.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const economyLifecycle = createLifecycleMachine('economy')

export const economySystem: GameSystem = {
  id: 'economy',
  init: () => {
    economyLifecycle.init()
  },
  step: () => {
    economyLifecycle.tick()
  },
  get lifecycle() {
    return economyLifecycle.view()
  },
}
