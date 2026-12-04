// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `npc` game system of CITY-ARCH-R014.
 * The npc game system: the citizens of src/game/npc/. It owns no per-tick sim behavior yet; the citizen simulation stays in src/engine/core/sim.ts.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const npcLifecycle = createLifecycleMachine('npc')

export const npcSystem: GameSystem = {
  id: 'npc',
  init: () => {
    npcLifecycle.init()
  },
  step: () => {
    npcLifecycle.tick()
  },
  get lifecycle() {
    return npcLifecycle.view()
  },
}
