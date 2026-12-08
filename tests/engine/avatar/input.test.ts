/**
 * @file input.test.ts
 * @description CITY-AVATAR-R006: the gamepad wins while connected and touch
 * is ignored then; the disconnect falls back to the keyboard with one notice.
 * CITY-AVATAR-R012: a click requests the pointer lock, Escape and an opened
 * panel release it, and a refused lock turns a held left drag into look.
 */
// spec: CITY-AVATAR-R006
// spec: CITY-AVATAR-R012
import { expect, it } from 'vitest'
import { createInputSystem, LOOK_SENSITIVITY } from '../../../src/engine/avatar/inputSystem'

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

// spec: CITY-AVATAR-R012
it('pointer_lock_and_drag_fallback', () => {
  // The sensitivity the row states.
  expect(LOOK_SENSITIVITY).toBe(0.0022)

  // The stubs: a canvas whose lock grants or refuses, and a document whose
  // pointer-lock element and exit the stubs drive.
  let granted = true
  let exits = 0
  const stubCanvas = (canvas: HTMLElement): void => {
    Object.defineProperty(canvas, 'requestPointerLock', {
      configurable: true,
      writable: true,
      value: (): void => {
        if (!granted) throw new Error('lock refused')
        Object.defineProperty(document, 'pointerLockElement', { configurable: true, writable: true, value: canvas })
        document.dispatchEvent(new Event('pointerlockchange'))
      },
    })
    Object.defineProperty(document, 'exitPointerLock', {
      configurable: true,
      writable: true,
      value: (): void => {
        exits++
        Object.defineProperty(document, 'pointerLockElement', { configurable: true, writable: true, value: null })
        document.dispatchEvent(new Event('pointerlockchange'))
      },
    })
  }
  const moveBy = (x: number, y: number): void => {
    const event = new MouseEvent('mousemove')
    // jsdom exposes movementX/Y as getters only; the own properties shadow them.
    Object.defineProperty(event, 'movementX', { value: x, configurable: true })
    Object.defineProperty(event, 'movementY', { value: y, configurable: true })
    window.dispatchEvent(event)
  }

  // A canvas whose lock is granted, at an injected sensitivity.
  const canvas = document.createElement('canvas')
  stubCanvas(canvas)
  const system = createInputSystem({ canvas, lookSensitivity: 0.01 })
  try {
    // A click requests the lock.
    canvas.dispatchEvent(new Event('click'))
    expect(document.pointerLockElement).toBe(canvas)

    // Mouse movement under the lock turns the view at the sensitivity.
    moveBy(50, -10)
    let state = system.poll()
    expect(state.camera.x).toBeCloseTo(0.5, 10)
    expect(state.camera.y).toBeCloseTo(-0.1, 10)

    // The look deltas reset each poll.
    state = system.poll()
    expect(state.camera.x).toBe(0)

    // Escape releases the lock.
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'Escape', key: 'Escape' }))
    expect(exits).toBe(1)
    expect(document.pointerLockElement).toBeNull()

    // Released, the mouse movement no longer turns the view.
    moveBy(50, -10)
    expect(system.poll().camera.x).toBe(0)

    // Opening a panel releases the lock.
    canvas.dispatchEvent(new Event('click'))
    expect(document.pointerLockElement).toBe(canvas)
    document.dispatchEvent(new Event('city:panel-open'))
    expect(document.pointerLockElement).toBeNull()
    expect(exits).toBe(2)
  } finally {
    system.dispose()
  }

  // A canvas whose lock is refused: the held left drag turns the view at the
  // row's default sensitivity.
  granted = false
  const refused = document.createElement('canvas')
  stubCanvas(refused)
  const dragSystem = createInputSystem({ canvas: refused })
  try {
    refused.dispatchEvent(new Event('click'))
    expect(document.pointerLockElement).toBeNull()

    window.dispatchEvent(new MouseEvent('mousedown', { button: 0 }))
    moveBy(100, 0)
    expect(dragSystem.poll().camera.x).toBeCloseTo(0.22, 10)

    // The drag ends with the button, and the look stops.
    window.dispatchEvent(new MouseEvent('mouseup', { button: 0 }))
    moveBy(100, 0)
    expect(dragSystem.poll().camera.x).toBe(0)
  } finally {
    dragSystem.dispose()
  }
})
