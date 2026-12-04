// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `combat` game system of CITY-ARCH-R014.
 * The combat game system (CITY-ARCH-R014): the combat play mode, enemy behaviour and damage of the future src/game/combat/ domain. No code lands in this domain yet; the system is registered honestly and steps nothing.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const combatLifecycle = createLifecycleMachine('combat')

export const combatSystem: GameSystem = {
  id: 'combat',
  init: () => {
    combatLifecycle.init()
  },
  step: () => {
    combatLifecycle.tick()
  },
  get lifecycle() {
    return combatLifecycle.view()
  },
}
