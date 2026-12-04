// spec: CITY-ARCH-R014
/**
 * @file system.ts
 * @description The `input` game system of CITY-ARCH-R014.
 * The input game system: keyboard/pointer/gamepad input that drives the person's path. It owns no per-tick sim behavior yet; the held-input path of CITY-CONTROL-R004.3 stays in src/engine/control/inputBatch.ts.
 * It exports exactly one GameSystem carrying the explicit lifecycle machine
 * (Created -> Initialized -> Running -> Disposed) — Created at import,
 * Initialized by init, Running by the first tick, Disposed only by an
 * explicit dispose. Every state change goes through the transition table.
 */
import { createLifecycleMachine } from '../../engine/runtime/lifecycle'
import type { GameSystem } from '../../engine/runtime/systems'

export const inputLifecycle = createLifecycleMachine('input')

export const inputSystem: GameSystem = {
  id: 'input',
  init: () => {
    inputLifecycle.init()
  },
  step: () => {
    inputLifecycle.tick()
  },
  get lifecycle() {
    return inputLifecycle.view()
  },
}
