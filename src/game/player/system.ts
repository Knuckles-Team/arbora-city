// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `player` game system of CITY-ARCH-R014.
 * The player game system: the avatar, stats, inventory and exploration of src/game/player/. It owns no per-tick sim behavior yet; the avatar of src/engine/avatar.ts keeps driving the person today.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const playerLifecycle = createLifecycleMachine('player')

export const playerSystem: GameSystem = {
  id: 'player',
  init: () => {
    playerLifecycle.init()
  },
  step: () => {
    playerLifecycle.tick()
  },
  get lifecycle() {
    return playerLifecycle.view()
  },
}
