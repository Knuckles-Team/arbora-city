/**
 * @file inputSystem.ts
 * @description Keyboard, mouse, gamepad and touch input
 * (CITY-AVATAR-R006): one `InputState` per `poll()`, the priority gamepad
 * then keyboard then touch, and a gamepad disconnect that falls back to the
 * keyboard with one notice. The settings panel that rebinds the keys lands
 * with CITY-AVATAR-R013.
 */
// spec: CITY-AVATAR-R006

/** Every action R006 binds; the R013 table extends the set. */
export type InputAction =
  | 'moveForward'
  | 'moveBack'
  | 'moveLeft'
  | 'moveRight'
  | 'sprint'
  | 'jump'
  | 'interact'
  | 'exit'
  | 'horn'
  | 'yawLeft'
  | 'yawRight'
  | 'throttle'
  | 'brake'
  | 'primary'
  | 'aim'

/** The actions, in declaration order. */
export const INPUT_ACTIONS: readonly InputAction[] = [
  'moveForward',
  'moveBack',
  'moveLeft',
  'moveRight',
  'sprint',
  'jump',
  'interact',
  'exit',
  'horn',
  'yawLeft',
  'yawRight',
  'throttle',
  'brake',
  'primary',
  'aim',
]

/** The device that wins a poll: gamepad, then keyboard, then touch. */
export type InputSource = 'gamepad' | 'keyboard' | 'touch' | 'none'

/** One frame's input: the held actions with their values, the winning device's move and camera vectors, and the winner. */
export interface InputState {
  /** Every action's held value, 0 to 1. */
  readonly actions: Record<InputAction, number>
  /** The winning device's movement: x strafe, y forward, each -1 to 1. */
  readonly move: { x: number; y: number }
  /** The winning device's camera turn since the last poll. */
  readonly camera: { x: number; y: number }
  readonly source: InputSource
}

export interface InputSystemOptions {
  /** Called once per gamepad disconnect; CITY-HUD-R016 wires the toast. */
  notify?: (text: string) => void
}

export interface InputSystem {
  /** This frame's input; the same object is written in place, so polling never allocates (CITY-ARCH-R017). */
  poll(): InputState
  /** Detach every listener. */
  dispose(): void
}

/**
 * The default bindings of R006, by keyboard code. E serves interact and the
 * helicopter's right yaw, and Space serves jump on foot and throttle in a
 * vehicle: the mode resolves which reading counts (CITY-AVATAR-R010.5).
 */
const KEY_BINDINGS: ReadonlyArray<readonly [InputAction, readonly string[]]> = [
  ['moveForward', ['KeyW']],
  ['moveBack', ['KeyS']],
  ['moveLeft', ['KeyA']],
  ['moveRight', ['KeyD']],
  ['sprint', ['ShiftLeft', 'ShiftRight']],
  ['jump', ['Space']],
  ['throttle', ['Space']],
  ['interact', ['KeyE']],
  ['yawRight', ['KeyE']],
  ['yawLeft', ['KeyQ']],
  ['horn', ['KeyF']],
]

/** The standard-mapping gamepad buttons: A interacts, B exits, Y sprints, the triggers drive and brake. */
const PAD_BUTTONS: ReadonlyArray<readonly [number, InputAction]> = [
  [0, 'interact'],
  [1, 'exit'],
  [3, 'sprint'],
  [6, 'brake'],
  [7, 'throttle'],
]

/** The virtual stick reads a drag of this many pixels as full deflection; the row states no radius. */
const STICK_RADIUS_PX = 60

const clampUnit = (value: number): number => (value > 1 ? 1 : value < -1 ? -1 : value)

/** The gamepad part R006 reads; CITY-AVATAR-R020 refines it with dead zones and settings. */
interface PadLike {
  readonly mapping: string
  readonly axes: readonly number[]
  readonly buttons: readonly { readonly pressed: boolean; readonly value: number }[]
}

/** A touch as the handlers read it; the tests dispatch plain objects over an Event. */
interface TouchLike {
  readonly clientX: number
  readonly clientY: number
  readonly identifier?: number
}

interface TouchPoint {
  readonly id: number
  x: number
  y: number
  readonly kind: 'stick' | 'drag'
}

export function createInputSystem(options: InputSystemOptions = {}): InputSystem {
  const notify = options.notify ?? ((): void => {})
  const heldKeys = new Set<string>()
  const heldMouseButtons = new Set<number>()
  const touches = new Map<number, TouchPoint>()
  let stickId: number | null = null
  let stickOriginX = 0
  let stickOriginY = 0
  let dragX = 0
  let dragY = 0
  let hadPad = false

  const actions = {} as Record<InputAction, number>
  for (const action of INPUT_ACTIONS) actions[action] = 0
  const move = { x: 0, y: 0 }
  const camera = { x: 0, y: 0 }
  const state: { actions: Record<InputAction, number>; move: { x: number; y: number }; camera: { x: number; y: number }; source: InputSource } = {
    actions,
    move,
    camera,
    source: 'none',
  }

  const readPads = (): readonly (PadLike | null)[] => {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return []
    return navigator.getGamepads() as unknown as readonly (PadLike | null)[]
  }

  const changed = (event: Event): readonly TouchLike[] => {
    const list = (event as Event & { changedTouches?: readonly TouchLike[] }).changedTouches
    return list ?? []
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    heldKeys.add(event.code)
  }
  const onKeyUp = (event: KeyboardEvent): void => {
    heldKeys.delete(event.code)
  }
  const onMouseDown = (event: MouseEvent): void => {
    heldMouseButtons.add(event.button)
  }
  const onMouseUp = (event: MouseEvent): void => {
    heldMouseButtons.delete(event.button)
  }

  const onTouchStart = (event: Event): void => {
    for (const point of changed(event)) {
      const id = point.identifier ?? 0
      if (point.clientX < window.innerWidth / 2 && stickId === null) {
        stickId = id
        stickOriginX = point.clientX
        stickOriginY = point.clientY
        touches.set(id, { id, x: point.clientX, y: point.clientY, kind: 'stick' })
      } else {
        touches.set(id, { id, x: point.clientX, y: point.clientY, kind: 'drag' })
      }
    }
  }

  const onTouchMove = (event: Event): void => {
    for (const point of changed(event)) {
      const id = point.identifier ?? 0
      const known = touches.get(id)
      if (known === undefined) continue
      if (known.kind === 'drag') {
        dragX += point.clientX - known.x
        dragY += point.clientY - known.y
      }
      known.x = point.clientX
      known.y = point.clientY
    }
  }

  const onTouchEnd = (event: Event): void => {
    for (const point of changed(event)) {
      const id = point.identifier ?? 0
      const known = touches.get(id)
      if (known !== undefined && known.kind === 'stick') stickId = null
      touches.delete(id)
    }
  }

  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('touchstart', onTouchStart)
  window.addEventListener('touchmove', onTouchMove)
  window.addEventListener('touchend', onTouchEnd)
  window.addEventListener('touchcancel', onTouchEnd)

  const poll = (): InputState => {
    for (const action of INPUT_ACTIONS) actions[action] = 0
    move.x = 0
    move.y = 0
    camera.x = 0
    camera.y = 0

    let pad: PadLike | null = null
    for (const candidate of readPads()) {
      if (candidate !== null && candidate.mapping === 'standard') {
        pad = candidate
        break
      }
    }

    if (pad !== null) {
      hadPad = true
      state.source = 'gamepad'
      for (const [index, action] of PAD_BUTTONS) {
        const button = pad.buttons[index]
        actions[action] = button !== undefined && button.pressed ? button.value : 0
      }
      // The sticks read raw here; CITY-AVATAR-R020 adds the dead zones.
      move.x = pad.axes[0] ?? 0
      move.y = -(pad.axes[1] ?? 0)
      camera.x = pad.axes[2] ?? 0
      camera.y = pad.axes[3] ?? 0
    } else {
      if (hadPad) {
        hadPad = false
        notify('Gamepad disconnected — the keyboard takes over.')
      }
      if (heldKeys.size > 0 || heldMouseButtons.size > 0) {
        state.source = 'keyboard'
        for (const [action, codes] of KEY_BINDINGS) {
          let held = false
          for (const code of codes) {
            if (heldKeys.has(code)) {
              held = true
              break
            }
          }
          if (held) actions[action] = 1
        }
        if (heldMouseButtons.has(0)) actions.primary = 1
        if (heldMouseButtons.has(2)) actions.aim = 1
        move.x = actions.moveRight - actions.moveLeft
        move.y = actions.moveForward - actions.moveBack
      } else if (touches.size > 0) {
        state.source = 'touch'
        if (stickId !== null) {
          const stick = touches.get(stickId)
          if (stick !== undefined) {
            move.x = clampUnit((stick.x - stickOriginX) / STICK_RADIUS_PX)
            move.y = clampUnit(-(stick.y - stickOriginY) / STICK_RADIUS_PX)
          }
        }
        camera.x = dragX
        camera.y = dragY
      } else {
        state.source = 'none'
      }
    }
    // The drag delta is since the last poll, whoever won.
    dragX = 0
    dragY = 0
    return state
  }

  const dispose = (): void => {
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('touchcancel', onTouchEnd)
    heldKeys.clear()
    heldMouseButtons.clear()
    touches.clear()
    stickId = null
  }

  return { poll, dispose }
}
