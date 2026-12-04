// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `physics` game system of CITY-ARCH-R014.
 * The physics game system: collisions, gravity and ragdoll of src/game/physics/. It owns no per-tick sim behavior yet; the fixed physics substeps stay in src/engine/core/sim.ts.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const physicsLifecycle = createLifecycleMachine('physics')

export const physicsSystem: GameSystem = {
  id: 'physics',
  init: () => {
    physicsLifecycle.init()
  },
  step: () => {
    physicsLifecycle.tick()
  },
  get lifecycle() {
    return physicsLifecycle.view()
  },
}
