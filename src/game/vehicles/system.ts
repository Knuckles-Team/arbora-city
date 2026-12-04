// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `vehicles` game system of CITY-ARCH-R014.
 * The vehicles game system: the fleet movement and interaction of src/game/vehicles/. It owns no per-tick sim behavior yet; the fleet of the sim stays in src/engine/core/traffic.ts.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const vehiclesLifecycle = createLifecycleMachine('vehicles')

export const vehiclesSystem: GameSystem = {
  id: 'vehicles',
  init: () => {
    vehiclesLifecycle.init()
  },
  step: () => {
    vehiclesLifecycle.tick()
  },
  get lifecycle() {
    return vehiclesLifecycle.view()
  },
}
