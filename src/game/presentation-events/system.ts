// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `presentation-events` game system of CITY-ARCH-R014.
 * The presentation-events game system (CITY-ARCH-R014): the effect emitter that turns sim events into scene effects. No code lands in this domain yet; the event bus and the scene effect list stay in src/engine/core/effects.ts and are applied by the step directly.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const presentationEventsLifecycle = createLifecycleMachine('presentation-events')

export const presentationEventsSystem: GameSystem = {
  id: 'presentation-events',
  init: () => {
    presentationEventsLifecycle.init()
  },
  step: () => {
    presentationEventsLifecycle.tick()
  },
  get lifecycle() {
    return presentationEventsLifecycle.view()
  },
}
