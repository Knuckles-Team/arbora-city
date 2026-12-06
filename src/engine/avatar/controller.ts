/**
 * @file controller.ts
 * @description The avatar controller of CITY-AVATAR-R001: input or
 * `CityHandle.dispatch` calls `avatar.send(event)`, the machine applies the
 * edge table, and every accepted change is reported once through the
 * listener the handle's `mode` event rides on.
 */
// spec: CITY-AVATAR-R001
import { AvatarModeMachine, type AvatarEvent, type AvatarMode } from './mode'

export interface AvatarController {
  /** The mode the machine is in. */
  readonly mode: AvatarMode
  /** Applies one event: reports the change, refuses illegal pairs. */
  send(event: AvatarEvent): AvatarMode
}

/** Creates the controller; `onMode` receives every accepted mode change. */
export function createAvatarController(onMode?: (mode: AvatarMode) => void): AvatarController {
  const machine = new AvatarModeMachine()
  return {
    get mode(): AvatarMode {
      return machine.mode
    },
    send(event: AvatarEvent): AvatarMode {
      const before = machine.mode
      const next = machine.send(event)
      if (onMode && next !== before) onMode(next)
      return next
    },
  }
}
