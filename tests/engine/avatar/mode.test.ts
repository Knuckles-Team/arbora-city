/**
 * @file mode.test.ts
 * @description CITY-AVATAR-R001: every edge of the avatar mode machine
 * reaches its target, every other state and event pair is refused, and each
 * accepted change is reported once through the controller.
 */
// spec: CITY-AVATAR-R001
import { expect, it } from 'vitest'
import {
  AVATAR_EVENTS,
  AVATAR_MODES,
  AvatarModeMachine,
  IllegalAvatarTransition,
  transition,
  type AvatarEvent,
  type AvatarMode,
} from '../../../src/engine/avatar/mode'
import { createAvatarController } from '../../../src/engine/avatar/controller'

const EDGES: ReadonlyArray<readonly [AvatarMode, AvatarEvent, AvatarMode]> = [
  ['Overview', 'ZoomIn', 'Street'],
  ['Street', 'ZoomOut', 'Overview'],
  ['Street', 'ToggleFirstPerson', 'FirstPerson'],
  ['FirstPerson', 'ToggleFirstPerson', 'Street'],
  ['Street', 'EnterBuilding', 'Interior'],
  ['FirstPerson', 'EnterBuilding', 'Interior'],
  ['Interior', 'ExitBuilding', 'FirstPerson'],
  ['Street', 'EnterVehicle', 'Vehicle'],
  ['FirstPerson', 'EnterVehicle', 'Vehicle'],
  ['Vehicle', 'ExitVehicle', 'Street'],
]

it('every_edge_and_every_illegal_pair', () => {
  // 5 modes and 7 events make 35 pairs: 10 edges, 25 refusals.
  expect(AVATAR_MODES).toHaveLength(5)
  expect(AVATAR_EVENTS).toHaveLength(7)
  expect(EDGES).toHaveLength(10)

  for (const [from, event, to] of EDGES) {
    expect(transition(from, event)).toBe(to)
    const machine = new AvatarModeMachine(from)
    expect(machine.send(event)).toBe(to)
    expect(machine.mode).toBe(to)
  }

  let refused = 0
  for (const from of AVATAR_MODES) {
    for (const event of AVATAR_EVENTS) {
      if (EDGES.some(([f, e]) => f === from && e === event)) continue
      refused += 1
      expect(() => transition(from, event)).toThrow(IllegalAvatarTransition)
      const machine = new AvatarModeMachine(from)
      expect(() => machine.send(event)).toThrow(IllegalAvatarTransition)
      expect(machine.mode).toBe(from) // a refused event moves nothing
    }
  }
  expect(refused).toBe(25)

  // The handle's `mode` event rides the controller: each change is reported once.
  const seen: AvatarMode[] = []
  const avatar = createAvatarController((mode) => seen.push(mode))
  expect(avatar.mode).toBe('Overview')
  avatar.send('ZoomIn')
  avatar.send('ToggleFirstPerson')
  avatar.send('EnterBuilding')
  avatar.send('ExitBuilding')
  avatar.send('EnterVehicle')
  avatar.send('ExitVehicle')
  expect(seen).toEqual(['Street', 'FirstPerson', 'Interior', 'FirstPerson', 'Vehicle', 'Street'])
  expect(() => avatar.send('ExitBuilding')).toThrow(IllegalAvatarTransition)
  expect(seen).toHaveLength(6) // the refusal reports nothing
})
