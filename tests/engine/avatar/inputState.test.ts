/**
 * @file inputState.test.ts
 * @description CITY-AVATAR-R019: a key tapped and released between two
 * frames still reports its edges once, a repeat adds none, blur releases
 * every held action, and the pointer delta and wheel reset each poll.
 */
// spec: CITY-AVATAR-R019
import { expect, it } from 'vitest'
import { createInputSystem } from '../../../src/engine/avatar/inputSystem'

function key(code: string, type: 'keydown' | 'keyup', repeat = false): void {
  window.dispatchEvent(new KeyboardEvent(type, { code, repeat }))
}

function mouse(type: string, init: MouseEventInit): void {
  window.dispatchEvent(new MouseEvent(type, init))
}

it('edges_deltas_repeat_and_blur', () => {
  const system = createInputSystem()
  try {
    // A tap between two frames reports pressed and released once, and the
    // held value is already back at 0.
    key('KeyW', 'keydown')
    key('KeyW', 'keyup')
    let state = system.poll()
    expect(state.pressed).toContain('moveForward')
    expect(state.released).toContain('moveForward')
    expect(state.actions.moveForward).toBe(0)
    state = system.poll()
    expect(state.pressed).toHaveLength(0)
    expect(state.released).toHaveLength(0)

    // A key repeat sends no second pressed while the key stays held.
    key('KeyD', 'keydown')
    state = system.poll()
    expect(state.pressed).toContain('moveRight')
    expect(state.actions.moveRight).toBe(1)
    key('KeyD', 'keydown', true)
    state = system.poll()
    expect(state.pressed).toHaveLength(0)
    expect(state.actions.moveRight).toBe(1)
    key('KeyD', 'keyup')
    state = system.poll()
    expect(state.released).toContain('moveRight')

    // Blur releases every held action.
    key('KeyA', 'keydown')
    state = system.poll()
    expect(state.actions.moveLeft).toBe(1)
    window.dispatchEvent(new Event('blur'))
    state = system.poll()
    expect(state.actions.moveLeft).toBe(0)
    expect(state.released).toContain('moveLeft')

    // The pointer position and its 12 px drag, resetting each poll.
    mouse('mousemove', { clientX: 100, clientY: 200 })
    state = system.poll()
    expect(state.pointer.x).toBe(100)
    expect(state.pointer.y).toBe(200)
    expect(state.pointerDelta.x).toBe(0)
    mouse('mousemove', { clientX: 112, clientY: 200 })
    state = system.poll()
    expect(state.pointerDelta.x).toBe(12)
    expect(state.pointerDelta.y).toBe(0)
    state = system.poll()
    expect(state.pointerDelta.x).toBe(0)
    expect(state.pointerDelta.y).toBe(0)

    // The wheel delta reports once and resets.
    window.dispatchEvent(new WheelEvent('wheel', { deltaY: 120 }))
    state = system.poll()
    expect(state.wheel).toBe(120)
    state = system.poll()
    expect(state.wheel).toBe(0)

    // The held mouse buttons report raw and as actions.
    mouse('mousedown', { button: 0 })
    state = system.poll()
    expect(state.mouseButtons).toContain(0)
    expect(state.actions.primary).toBe(1)
    expect(state.pressed).toContain('primary')
    mouse('mouseup', { button: 0 })
    state = system.poll()
    expect(state.mouseButtons).toHaveLength(0)
    expect(state.released).toContain('primary')
  } finally {
    system.dispose()
  }
})
