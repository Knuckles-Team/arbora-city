/**
 * @file inputSystem.ts
 * @description Keyboard, mouse, gamepad and touch input
 * (CITY-AVATAR-R006): one `InputState` per `poll()`, the priority gamepad
 * then keyboard then touch, and a gamepad disconnect that falls back to the
 * keyboard with one notice. The settings panel that rebinds the keys lands
 * with CITY-AVATAR-R013: its table overlays the defaults below, and this
 * system rebuilds its maps when the table changes. The per-frame snapshot
 * with edges and deltas is CITY-AVATAR-R019: DOM events write a pending
 * buffer that `poll()` swaps, so a key tapped and released between two frames
 * still reports its edges once, a repeat sends no second pressed, and blur
 * releases every held action. The pointer lock of CITY-AVATAR-R012 turns
 * mouse movement under the lock into look, releases on Escape and on an
 * opened panel, and falls back to a held left drag when the browser refuses.
 * The gamepad reader of CITY-AVATAR-R020 reads the pads through the dead
 * zones and the `gamepadEnabled` setting, and the connect and disconnect
 * events each raise one notice.
 */
// spec: CITY-AVATAR-R006, CITY-AVATAR-R019, CITY-AVATAR-R020
import { currentBindings, onBindingsChange, type ActionBinding, type BindingsTable } from './bindings'
import { readGamepad, type GamepadRead, type GamepadSettings } from './gamepad'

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

/**
 * One frame's input (CITY-AVATAR-R019): the held actions with their values,
 * the actions pressed and released since the last poll, the pointer position
 * and its delta in pixels since the last poll, the wheel delta, the held
 * mouse buttons, and the winning device's move and camera vectors.
 */
export interface InputState {
  /** Every action's held value, 0 to 1. */
  readonly actions: Record<InputAction, number>
  /** The actions pressed since the last poll. */
  readonly pressed: readonly InputAction[]
  /** The actions released since the last poll. */
  readonly released: readonly InputAction[]
  /** The pointer position. */
  readonly pointer: { x: number; y: number }
  /** The pointer movement in pixels since the last poll. */
  readonly pointerDelta: { x: number; y: number }
  /** The wheel delta since the last poll. */
  readonly wheel: number
  /** The held mouse buttons, by DOM button index. */
  readonly mouseButtons: readonly number[]
  /** The winning device's movement: x strafe, y forward, each -1 to 1. */
  readonly move: { x: number; y: number }
  /** The winning device's camera turn since the last poll. */
  readonly camera: { x: number; y: number }
  readonly source: InputSource
}

export interface InputSystemOptions {
  /** Called once per gamepad disconnect; CITY-HUD-R016 wires the toast. */
  notify?: (text: string) => void
  // spec: CITY-AVATAR-R012
  /** The canvas whose click requests the pointer lock; look stays off without it. */
  canvas?: HTMLElement
  /** The look sensitivity in radian per pixel; the default is LOOK_SENSITIVITY. */
  lookSensitivity?: number
  // spec: CITY-AVATAR-R020
  /** The gamepad reader's settings; absent means the reader's defaults. */
  gamepad?: Partial<GamepadSettings>
}

export interface InputSystem {
  /** This frame's input; the same object is written in place, so polling never allocates (CITY-ARCH-R017). */
  poll(): InputState
  // spec: CITY-AVATAR-R012
  /** Request the pointer lock on the canvas; a refusal turns on the drag fallback. */
  requestLook(): void
  /** Release the pointer lock; the `city:panel-open` event calls it when a panel opens. */
  releaseLook(): void
  /** Detach every listener. */
  dispose(): void
}

/**
 * The default bindings of R006, by keyboard code. E serves interact and the
 * helicopter's right yaw, and Space serves jump on foot and throttle in a
 * vehicle: the mode resolves which reading counts (CITY-AVATAR-R010.5).
 */
const DEFAULT_KEY_BINDINGS: ReadonlyArray<readonly [InputAction, readonly string[]]> = [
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

// spec: CITY-AVATAR-R019
/** The by-code index of a key binding list: E presses interact and yawRight, Space jump and throttle. */
const byCode = (
  keys: readonly (readonly [InputAction, readonly string[]])[],
): ReadonlyMap<string, readonly InputAction[]> => {
  const map = new Map<string, InputAction[]>()
  for (const [action, codes] of keys) {
    for (const code of codes) {
      const bound = map.get(code) ?? []
      bound.push(action)
      map.set(code, bound)
    }
  }
  return map
}

// spec: CITY-AVATAR-R013 — the R013 table overlays these defaults: a rebind
// replaces the action's input on its device, and an untouched default keeps
// the R006 set (the Shift mirror, the E and Space dual roles).
/** The default mouse buttons that are actions: primary is button 0, aim button 2. */
const DEFAULT_MOUSE_BUTTONS: ReadonlyMap<number, InputAction> = new Map([
  [0, 'primary'],
  [2, 'aim'],
])

/** The default standard-mapping gamepad buttons: A interacts, B exits, Y sprints, the triggers drive and brake. */
const DEFAULT_PAD_BUTTONS: ReadonlyArray<readonly [number, InputAction]> = [
  [0, 'interact'],
  [1, 'exit'],
  [3, 'sprint'],
  [6, 'brake'],
  [7, 'throttle'],
]

/** The standard-mapping button indices of the gamepad names the R013 table uses. */
const PAD_INDEX: Readonly<Record<string, number>> = {
  A: 0,
  B: 1,
  X: 2,
  Y: 3,
  LB: 4,
  RB: 5,
  LT: 6,
  RT: 7,
  Select: 8,
  Start: 9,
  L3: 10,
  R3: 11,
  Up: 12,
  Down: 13,
  Left: 14,
  Right: 15,
}

const tableBinding = (table: BindingsTable, action: InputAction): ActionBinding | undefined => table[action]

/** The keyboard map under the table; an action R006 left to the pad only joins the keyboard when the table binds a key (exit, X). */
const overlayKeys = (table: BindingsTable): readonly (readonly [InputAction, readonly string[]])[] => {
  const keys: (readonly [InputAction, readonly string[]])[] = []
  for (const [action, codes] of DEFAULT_KEY_BINDINGS) {
    const binding = tableBinding(table, action)
    if (binding !== undefined && binding.keyboard !== null && !codes.includes(binding.keyboard)) {
      keys.push([action, [binding.keyboard]])
    } else {
      keys.push([action, codes])
    }
  }
  const exit = tableBinding(table, 'exit')
  if (exit !== undefined && exit.keyboard !== null) keys.push(['exit', [exit.keyboard]])
  return keys
}

/** The mouse map under the table: primary and aim take the table's button. */
const overlayMouse = (table: BindingsTable): ReadonlyMap<number, InputAction> => {
  const byButton = new Map(DEFAULT_MOUSE_BUTTONS)
  for (const [button, action] of DEFAULT_MOUSE_BUTTONS) {
    const binding = tableBinding(table, action)
    if (binding !== undefined && binding.mouse !== null && binding.mouse !== button) {
      byButton.delete(button)
      byButton.set(binding.mouse, action)
    }
  }
  return byButton
}

/** The gamepad map under the table: the table's button name replaces the default button. */
const overlayPads = (table: BindingsTable): readonly (readonly [number, InputAction])[] => {
  const pads: (readonly [number, InputAction])[] = []
  for (const [button, action] of DEFAULT_PAD_BUTTONS) {
    const binding = tableBinding(table, action)
    const name = binding === undefined ? undefined : binding.gamepad
    const index = name === null || name === undefined ? undefined : PAD_INDEX[name]
    pads.push([index ?? button, action])
  }
  return pads
}

/** The virtual stick reads a drag of this many pixels as full deflection; the row states no radius. */
const STICK_RADIUS_PX = 60

// spec: CITY-AVATAR-R012
/** The look sensitivity the row states: 0.0022 radian per pixel of mouse movement. */
export const LOOK_SENSITIVITY = 0.0022

const clampUnit = (value: number): number => (value > 1 ? 1 : value < -1 ? -1 : value)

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

/** The state object `poll()` writes in place; the same object is returned every frame (CITY-ARCH-R017). */
interface MutableInputState {
  actions: Record<InputAction, number>
  pressed: InputAction[]
  released: InputAction[]
  pointer: { x: number; y: number }
  pointerDelta: { x: number; y: number }
  wheel: number
  mouseButtons: number[]
  move: { x: number; y: number }
  camera: { x: number; y: number }
  source: InputSource
}

export function createInputSystem(options: InputSystemOptions = {}): InputSystem {
  const notify = options.notify ?? ((): void => {})
  // spec: CITY-AVATAR-R013 — the rebind table overlays the R006 defaults;
  // the settings panel writes through bindings.ts, and this system rebuilds.
  let keyBindings = overlayKeys(currentBindings())
  let actionsByCode = byCode(keyBindings)
  let mouseByButton = overlayMouse(currentBindings())
  let padButtons = overlayPads(currentBindings())
  const applyBindings = (): void => {
    const table = currentBindings()
    keyBindings = overlayKeys(table)
    actionsByCode = byCode(keyBindings)
    mouseByButton = overlayMouse(table)
    padButtons = overlayPads(table)
  }
  const offBindings = onBindingsChange(applyBindings)
  // spec: CITY-AVATAR-R012 — the pointer lock: mouse movement under the lock
  // turns the view, Escape and an opened panel release it, and a refused lock
  // turns a held left drag into look.
  const canvas = options.canvas
  const sensitivity = options.lookSensitivity ?? LOOK_SENSITIVITY
  let locked = false
  let dragLook = false
  let dragHeld = false
  let lookX = 0
  let lookY = 0

  const requestLook = (): void => {
    if (canvas === undefined) return
    try {
      const requested: unknown = canvas.requestPointerLock()
      if (requested instanceof Promise) void requested.catch(() => { dragLook = true })
    } catch {
      dragLook = true
    }
  }
  const releaseLook = (): void => {
    locked = false
    if (typeof document.exitPointerLock === 'function') document.exitPointerLock()
  }
  const onPointerLockChange = (): void => {
    locked = canvas !== undefined && document.pointerLockElement === canvas
  }
  const onPointerLockError = (): void => {
    dragLook = true
  }
  const onPanelOpen = (): void => {
    releaseLook()
  }
  if (canvas !== undefined) {
    canvas.addEventListener('click', requestLook)
    canvas.addEventListener('pointerlockerror', onPointerLockError)
  }
  document.addEventListener('pointerlockchange', onPointerLockChange)
  document.addEventListener('city:panel-open', onPanelOpen)
  const heldKeys = new Set<string>()
  const heldMouseButtons = new Set<number>()
  const touches = new Map<number, TouchPoint>()
  // spec: CITY-AVATAR-R019 — DOM events only write this pending buffer; poll() swaps it.
  const pendingPressed = new Set<InputAction>()
  const pendingReleased = new Set<InputAction>()
  let pointerX = 0
  let pointerY = 0
  let pointerSeen = false
  let pointerDeltaX = 0
  let pointerDeltaY = 0
  let wheelDelta = 0
  let stickId: number | null = null
  let stickOriginX = 0
  let stickOriginY = 0
  let dragX = 0
  let dragY = 0
  let hadPad = false
  // spec: CITY-AVATAR-R020 — the reader's settings and its reused read, and
  // the disconnect the gamepaddisconnected event already announced.
  const gamepadSettings = options.gamepad ?? {}
  const gamepadRead: GamepadRead = { active: false, axes: [], buttons: [] }
  let disconnectNotified = false

  const actions = {} as Record<InputAction, number>
  for (const action of INPUT_ACTIONS) actions[action] = 0
  const pressed: InputAction[] = []
  const released: InputAction[] = []
  const pointer = { x: 0, y: 0 }
  const pointerDelta = { x: 0, y: 0 }
  const mouseButtons: number[] = []
  const move = { x: 0, y: 0 }
  const camera = { x: 0, y: 0 }
  const state: MutableInputState = {
    actions,
    pressed,
    released,
    pointer,
    pointerDelta,
    wheel: 0,
    mouseButtons,
    move,
    camera,
    source: 'none',
  }

  const changed = (event: Event): readonly TouchLike[] => {
    const list = (event as Event & { changedTouches?: readonly TouchLike[] }).changedTouches
    return list ?? []
  }

  const onKeyDown = (event: KeyboardEvent): void => {
    heldKeys.add(event.code)
    // Escape releases the pointer lock (CITY-AVATAR-R012).
    if (event.code === 'Escape' && locked) releaseLook()
    // A key repeat sends no second pressed (CITY-AVATAR-R019).
    if (event.repeat) return
    const bound = actionsByCode.get(event.code)
    if (bound !== undefined) {
      for (const action of bound) pendingPressed.add(action)
    }
  }
  const onKeyUp = (event: KeyboardEvent): void => {
    heldKeys.delete(event.code)
    const bound = actionsByCode.get(event.code)
    if (bound !== undefined) {
      for (const action of bound) pendingReleased.add(action)
    }
  }
  const onMouseDown = (event: MouseEvent): void => {
    heldMouseButtons.add(event.button)
    const action = mouseByButton.get(event.button)
    if (action !== undefined) pendingPressed.add(action)
    // spec: CITY-AVATAR-R012 — a refused lock turns the held left button into drag look.
    if (dragLook && event.button === 0) dragHeld = true
  }
  const onMouseUp = (event: MouseEvent): void => {
    heldMouseButtons.delete(event.button)
    const action = mouseByButton.get(event.button)
    if (action !== undefined) pendingReleased.add(action)
    if (event.button === 0) dragHeld = false
  }
  const onMouseMove = (event: MouseEvent): void => {
    if (pointerSeen) {
      pointerDeltaX += event.clientX - pointerX
      pointerDeltaY += event.clientY - pointerY
    }
    pointerX = event.clientX
    pointerY = event.clientY
    pointerSeen = true
    // spec: CITY-AVATAR-R012 — under the lock, or in the drag fallback, the
    // movement turns the view at the sensitivity.
    if (locked || dragHeld) {
      lookX += event.movementX * sensitivity
      lookY += event.movementY * sensitivity
    }
  }
  const onWheel = (event: WheelEvent): void => {
    wheelDelta += event.deltaY
  }
  const onBlur = (): void => {
    // Blur releases every held action (CITY-AVATAR-R019).
    for (const code of heldKeys) {
      const bound = actionsByCode.get(code)
      if (bound !== undefined) {
        for (const action of bound) pendingReleased.add(action)
      }
    }
    heldKeys.clear()
    for (const button of heldMouseButtons) {
      const action = mouseByButton.get(button)
      if (action !== undefined) pendingReleased.add(action)
    }
    heldMouseButtons.clear()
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

  // spec: CITY-AVATAR-R020 — the connect and disconnect events each raise one
  // notice; a pad whose mapping is not standard is ignored with one.
  const onGamepadConnected = (event: Event): void => {
    const pad = (event as Event & { gamepad?: { readonly mapping: string } }).gamepad
    if (pad !== undefined && pad.mapping !== 'standard') {
      notify('Gamepad ignored — its mapping is not standard.')
      return
    }
    notify('Gamepad connected — it takes over the controls.')
  }
  const onGamepadDisconnected = (): void => {
    disconnectNotified = true
    notify('Gamepad disconnected — the keyboard takes over.')
  }
  window.addEventListener('keydown', onKeyDown)
  window.addEventListener('keyup', onKeyUp)
  window.addEventListener('mousedown', onMouseDown)
  window.addEventListener('mouseup', onMouseUp)
  window.addEventListener('mousemove', onMouseMove)
  window.addEventListener('wheel', onWheel)
  window.addEventListener('blur', onBlur)
  window.addEventListener('touchstart', onTouchStart)
  window.addEventListener('touchmove', onTouchMove)
  window.addEventListener('touchend', onTouchEnd)
  window.addEventListener('touchcancel', onTouchEnd)
  // spec: CITY-AVATAR-R020
  window.addEventListener('gamepadconnected', onGamepadConnected)
  window.addEventListener('gamepaddisconnected', onGamepadDisconnected)

  const poll = (): InputState => {
    for (const action of INPUT_ACTIONS) actions[action] = 0
    move.x = 0
    move.y = 0
    camera.x = 0
    camera.y = 0
    // spec: CITY-AVATAR-R019 — the pending buffer swaps into the report, and
    // the pointer delta and wheel reset each poll.
    state.pressed.length = 0
    for (const action of pendingPressed) state.pressed.push(action)
    pendingPressed.clear()
    state.released.length = 0
    for (const action of pendingReleased) state.released.push(action)
    pendingReleased.clear()
    state.pointer.x = pointerX
    state.pointer.y = pointerY
    state.pointerDelta.x = pointerDeltaX
    state.pointerDelta.y = pointerDeltaY
    state.wheel = wheelDelta
    pointerDeltaX = 0
    pointerDeltaY = 0
    wheelDelta = 0
    state.mouseButtons.length = 0
    for (const button of heldMouseButtons) state.mouseButtons.push(button)

    // spec: CITY-AVATAR-R020 — the reader picks the standard pad and applies
    // the dead zones; the read is reused, so the poll never allocates.
    const read = readGamepad(gamepadSettings, gamepadRead)
    if (read.active) {
      hadPad = true
      disconnectNotified = false
      state.source = 'gamepad'
      for (const [index, action] of padButtons) {
        const button = read.buttons[index]
        actions[action] = button !== undefined && button.pressed ? button.value : 0
      }
      move.x = read.axes[0] ?? 0
      move.y = -(read.axes[1] ?? 0)
      camera.x = read.axes[2] ?? 0
      camera.y = read.axes[3] ?? 0
    } else {
      if (hadPad) {
        hadPad = false
        // The disconnect event already raised the one notice.
        if (!disconnectNotified) notify('Gamepad disconnected — the keyboard takes over.')
        disconnectNotified = false
      }
      if (heldKeys.size > 0 || heldMouseButtons.size > 0) {
        state.source = 'keyboard'
        for (const [action, codes] of keyBindings) {
          let held = false
          for (const code of codes) {
            if (heldKeys.has(code)) {
              held = true
              break
            }
          }
          if (held) actions[action] = 1
        }
        for (const [button, action] of mouseByButton) {
          if (heldMouseButtons.has(button)) actions[action] = 1
        }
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
      // spec: CITY-AVATAR-R012 — the locked mouse and the drag fallback turn the view.
      camera.x += lookX
      camera.y += lookY
    }
    // The drag delta is since the last poll, whoever won.
    dragX = 0
    dragY = 0
    lookX = 0
    lookY = 0
    return state
  }

  const dispose = (): void => {
    offBindings()
    window.removeEventListener('keydown', onKeyDown)
    window.removeEventListener('keyup', onKeyUp)
    window.removeEventListener('mousedown', onMouseDown)
    window.removeEventListener('mouseup', onMouseUp)
    window.removeEventListener('mousemove', onMouseMove)
    window.removeEventListener('wheel', onWheel)
    window.removeEventListener('blur', onBlur)
    window.removeEventListener('touchstart', onTouchStart)
    window.removeEventListener('touchmove', onTouchMove)
    window.removeEventListener('touchend', onTouchEnd)
    window.removeEventListener('touchcancel', onTouchEnd)
    // spec: CITY-AVATAR-R020
    window.removeEventListener('gamepadconnected', onGamepadConnected)
    window.removeEventListener('gamepaddisconnected', onGamepadDisconnected)
    // spec: CITY-AVATAR-R012
    if (canvas !== undefined) {
      canvas.removeEventListener('click', requestLook)
      canvas.removeEventListener('pointerlockerror', onPointerLockError)
    }
    document.removeEventListener('pointerlockchange', onPointerLockChange)
    document.removeEventListener('city:panel-open', onPanelOpen)
    heldKeys.clear()
    heldMouseButtons.clear()
    touches.clear()
    stickId = null
  }

  return { poll, dispose, requestLook, releaseLook }
}
