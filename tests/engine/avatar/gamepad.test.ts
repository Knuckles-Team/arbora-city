// spec: CITY-AVATAR-R020
/**
 * @file gamepad.test.ts
 * @description CITY-AVATAR-R020: the stick dead zone reads 0 at 0.1 and 0.5
 * at 0.575, the triggers read with a 0.05 dead zone, disabling returns the
 * empty state, and connect and disconnect events each raise one notice.
 */
import { expect, it } from 'vitest'
import {
  DEAD_ZONE_MAX,
  DEAD_ZONE_MIN,
  DEFAULT_GAMEPAD_SETTINGS,
  TRIGGER_DEAD_ZONE,
  readGamepad,
} from '../../../src/engine/avatar/gamepad'
import { createInputSystem } from '../../../src/engine/avatar/inputSystem'

/** A standard-mapping gamepad stub: 16 buttons, `overrides` where the row gives them. */
function makePad(axes: readonly number[], overrides: Record<number, { pressed: boolean; value: number }> = {}) {
  return {
    mapping: 'standard',
    axes,
    buttons: Array.from({ length: 16 }, (_, index) => overrides[index] ?? { pressed: false, touched: false, value: 0 }),
  }
}

function stubPads(pads: readonly unknown[]): void {
  Object.defineProperty(navigator, 'getGamepads', {
    value: () => pads,
    configurable: true,
    writable: true,
  })
}

it('deadzone_triggers_events_and_disable', () => {
  // The row's numbers: the dead zone bounds, the default, and the trigger dead zone.
  expect(DEFAULT_GAMEPAD_SETTINGS.enabled).toBe(true)
  expect(DEFAULT_GAMEPAD_SETTINGS.deadZone).toBe(0.15)
  expect(DEAD_ZONE_MIN).toBe(0.05)
  expect(DEAD_ZONE_MAX).toBe(0.4)
  expect(TRIGGER_DEAD_ZONE).toBe(0.05)

  // A stick at 0.1 sits inside the 0.15 dead zone and reads 0.
  stubPads([makePad([0.1, 0, 0, 0])])
  let read = readGamepad()
  expect(read.active).toBe(true)
  expect(read.axes[0]).toBe(0)
  expect(read.axes[1]).toBe(0)

  // A stick at 0.575 reads 0.5: (0.575 - 0.15) / (1 - 0.15).
  stubPads([makePad([0.575, 0, 0, 0])])
  read = readGamepad()
  expect(read.axes[0]).toBeCloseTo(0.5, 10)
  expect(read.axes[1]).toBe(0)

  // The dead zone setting clamps to 0.05 through 0.4.
  stubPads([makePad([0.575, 0, 0, 0])])
  expect(readGamepad({ deadZone: 0.01 }).axes[0]).toBeCloseTo((0.575 - 0.05) / 0.95, 10)
  expect(readGamepad({ deadZone: 9 }).axes[0]).toBeCloseTo((0.575 - 0.4) / 0.6, 10)

  // A trigger at 0.5 reads 0.5; a trigger below the 0.05 dead zone reads 0.
  stubPads([makePad([0, 0, 0, 0], { 6: { pressed: true, value: 0.04 }, 7: { pressed: true, value: 0.5 } })])
  read = readGamepad()
  expect(read.buttons[7]?.value).toBe(0.5)
  expect(read.buttons[6]?.value).toBe(0)

  // Disabling returns the empty state, and a pad whose mapping is not
  // standard is never read.
  const disabled = readGamepad({ enabled: false })
  expect(disabled.active).toBe(false)
  expect(disabled.axes).toHaveLength(0)
  expect(disabled.buttons).toHaveLength(0)
  stubPads([{ mapping: 'nonstandard', axes: [1, 0, 0, 0], buttons: [] }])
  expect(readGamepad().active).toBe(false)

  // The events raise one notice each, and a non-standard pad is ignored with one.
  const notices: string[] = []
  const system = createInputSystem({ notify: (text) => notices.push(text) })
  try {
    const connected = new Event('gamepadconnected')
    Object.assign(connected, { gamepad: makePad([0, 0, 0, 0]) })
    window.dispatchEvent(connected)
    expect(notices).toHaveLength(1)

    // A pad read then disconnected: the event's notice stands alone — the
    // poll's own disconnect notice does not double it.
    stubPads([makePad([0, 0, 0, 0])])
    expect(system.poll().source).toBe('gamepad')
    window.dispatchEvent(new Event('gamepaddisconnected'))
    expect(notices).toHaveLength(2)
    stubPads([])
    system.poll()
    expect(notices).toHaveLength(2)

    // A non-standard pad is ignored with one notice.
    const odd = new Event('gamepadconnected')
    Object.assign(odd, { gamepad: { ...makePad([0, 0, 0, 0]), mapping: 'nonstandard' } })
    window.dispatchEvent(odd)
    expect(notices).toHaveLength(3)
  } finally {
    system.dispose()
  }
})
