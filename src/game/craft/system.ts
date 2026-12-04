// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `craft` game system of CITY-ARCH-R014.
 * The craft game system (CITY-ARCH-R014): crafting, recipes and resources of the future src/game/craft/ domain. No code lands in this domain yet; the system is registered honestly and steps nothing. The crafting domain that exists today (src/game/crafting/) holds the crafting libraries and is not wired by this registry yet.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const craftLifecycle = createLifecycleMachine('craft')

export const craftSystem: GameSystem = {
  id: 'craft',
  init: () => {
    craftLifecycle.init()
  },
  step: () => {
    craftLifecycle.tick()
  },
  get lifecycle() {
    return craftLifecycle.view()
  },
}
