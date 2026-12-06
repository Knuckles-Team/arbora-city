/**
 * @file input.test.ts
 * @description CITY-AVATAR-R006: the gamepad wins while connected and touch
 * is ignored then; the disconnect falls back to the keyboard with one notice.
 */
// spec: CITY-AVATAR-R006
import { expect, it } from 'vitest'
import { createInputSystem } from '../../../src/engine/avatar/inputSystem'

/** A standard-mapping gamepad stub: 16 buttons, `pressed` where the row gives them. */
function makePad(axes: readonly number[], pressed: readonly number[] = []) {
  return {
    mapping: 'standard',
    axes,
    buttons: Array.from({ length: 16 }, (_, index) => ({
      pressed: pressed.includes(index),
      touched: pressed.includes(index),
      value: pressed.includes(index) ? 1 : 0,
    })),
  }
}

function stubPads(pads: readonly unknown[]): void {
  Object.defineProperty(navigator, 'getGamepads', {
    value: () => pads,
    configurable: true,
    writable: true,
  })
}

function holdKey(code: string): void {
  window.dispatchEvent(new KeyboardEvent('keydown', { code }))
}

function touch(type: string, points: readonly { clientX: number; clientY: number; identifier: number }[]): void {
  const event = new Event(type)
  Object.assign(event, { touches: points, changedTouches: points })
  window.dispatchEvent(event)
}

it('bindings_priority_and_disconnect', () => {
  const notices: string[] = []
  const system = createInputSystem({ notify: (text) => notices.push(text) })
  try {
    stubPads([])
    // D is held on the keyboard before the gamepad arrives.
    holdKey('KeyD')

    // The gamepad wins while connected: its stick left beats the held D, and
    // the keyboard action stays at 0 while the pad rules the poll.
    stubPads([makePad([-1, 0, 0, 0])])
    let state = system.poll()
    expect(state.source).toBe('gamepad')
    expect(state.move.x).toBeCloseTo(-1)
    expect(state.actions.moveRight).toBe(0)
    expect(notices).toHaveLength(0)

    // The default bindings read the pad: A interacts.
    stubPads([makePad([-1, 0, 0, 0], [0])])
    state = system.poll()
    expect(state.actions.interact).toBe(1)

    // Touch is ignored while the gamepad is connected.
    touch('touchstart', [{ clientX: 100, clientY: 300, identifier: 1 }])
    touch('touchmove', [{ clientX: 170, clientY: 300, identifier: 1 }])
    state = system.poll()
    expect(state.source).toBe('gamepad')
    expect(state.move.x).toBeCloseTo(-1)

    // The disconnect falls back to the keyboard — D is still held — with one
    // notice, and the keyboard still outranks the touch that never left.
    stubPads([])
    state = system.poll()
    expect(state.source).toBe('keyboard')
    expect(state.move.x).toBeCloseTo(1)
    expect(state.actions.moveRight).toBe(1)
    expect(notices).toHaveLength(1)
  } finally {
    system.dispose()
  }
})
