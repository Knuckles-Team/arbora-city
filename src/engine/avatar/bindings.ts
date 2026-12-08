/**
 * @file bindings.ts
 * @description The rebind table of CITY-AVATAR-R013: every input action with
 * its default keyboard key, mouse button and gamepad button. The settings
 * panel rebinds an action to any free key or button; a taken input refuses
 * `BINDING_CONFLICT` and names the holder, and `Reset` restores the defaults.
 * The table persists in the `localStorage` key `arbora-city.bindings`, and
 * the input system listens for changes, so a rebind reaches the poll.
 */
// spec: CITY-AVATAR-R013
import DEFAULT_TABLE_JSON from './bindings.json'

/** The one `localStorage` key the table lives under. */
export const BINDINGS_STORAGE_KEY = 'arbora-city.bindings'

/** One action's inputs: a keyboard code, a mouse button and a gamepad button, each free to be null. */
export interface ActionBinding {
  /** The `KeyboardEvent.code`, or null when the action has no default key. */
  readonly keyboard: string | null
  /** The DOM mouse button index — Mouse 1 is 0, Mouse 2 is 2 — or null. */
  readonly mouse: number | null
  /** The standard-mapping gamepad button name, or null. */
  readonly gamepad: string | null
}

/** The rebindable actions, named by the row. */
export type BindAction =
  | 'moveForward'
  | 'moveBack'
  | 'moveLeft'
  | 'moveRight'
  | 'sprint'
  | 'jump'
  | 'interact'
  | 'exit'
  | 'horn'
  | 'camera'
  | 'photo'
  | 'captureFrame'
  | 'toggleHud'
  | 'pause'
  | 'speedUp'
  | 'speedDown'
  | 'openTools'
  | 'openApprovals'
  | 'followMission'
  | 'boardMission'
  | 'stopMission'
  | 'confirmRun'
  | 'cancel'
  | 'crouch'
  | 'prone'
  | 'dodge'
  | 'chat'
  | 'scoreboard'
  | 'primary'
  | 'aim'

/** The actions, in the row's declaration order; the settings panel lists them in this order. */
export const BIND_ACTIONS: readonly BindAction[] = [
  'moveForward',
  'moveBack',
  'moveLeft',
  'moveRight',
  'sprint',
  'jump',
  'interact',
  'exit',
  'horn',
  'camera',
  'photo',
  'captureFrame',
  'toggleHud',
  'pause',
  'speedUp',
  'speedDown',
  'openTools',
  'openApprovals',
  'followMission',
  'boardMission',
  'stopMission',
  'confirmRun',
  'cancel',
  'crouch',
  'prone',
  'dodge',
  'chat',
  'scoreboard',
  'primary',
  'aim',
]

/** The table: every action with its inputs. */
export type BindingsTable = Readonly<Record<string, ActionBinding>>

/** The defaults, straight from the table file. */
const DEFAULTS: BindingsTable = DEFAULT_TABLE_JSON

/** The gamepad button names the table and the rebind parser accept; the standard-mapping indices live in the input system. */
const GAMEPAD_BUTTON_NAMES: readonly string[] = [
  'A',
  'B',
  'X',
  'Y',
  'LB',
  'RB',
  'LT',
  'RT',
  'Select',
  'Start',
  'L3',
  'R3',
  'Up',
  'Down',
  'Left',
  'Right',
]

/** One rebind input: a device and its value. */
type RebindInput =
  | { readonly device: 'keyboard'; readonly code: string }
  | { readonly device: 'mouse'; readonly button: number }
  | { readonly device: 'gamepad'; readonly name: string }

/** The outcome of a rebind: done, refused because the input is taken, or not a key or button. */
export type RebindResult =
  | { readonly ok: true }
  | { readonly ok: false; readonly error: 'BINDING_CONFLICT'; readonly holder: BindAction }
  | { readonly ok: false; readonly error: 'UNKNOWN_INPUT' }

// The mouse labels follow the row's naming: Mouse 1 is the left button (index 0),
// Mouse 2 the right button (index 2), and Mouse 3 the middle button (index 1).
const MOUSE_LABELS: readonly string[] = ['Mouse1', 'Mouse3', 'Mouse2']

const mouseLabel = (button: number): string =>
  button < MOUSE_LABELS.length ? MOUSE_LABELS[button] : `Mouse${button + 1}`

const parseMouseLabel = (label: string): number | null => {
  const known = MOUSE_LABELS.indexOf(label)
  if (known >= 0) return known
  const numbered = /^Mouse(\d+)$/.exec(label)
  if (numbered !== null && Number(numbered[1]) >= 4) return Number(numbered[1]) - 1
  return null
}

/** The rebind input string for a DOM mouse button, for the settings panel's capture. */
export const mouseInputFor = (button: number): string => mouseLabel(button)

/** Parse a rebind input: a mouse label, a `Pad<name>`, or a keyboard code. Null when it is none of those. */
const parseRebindInput = (input: string): RebindInput | null => {
  const mouse = parseMouseLabel(input)
  if (mouse !== null) return { device: 'mouse', button: mouse }
  if (input.startsWith('Pad')) {
    const name = input.slice(3)
    if (GAMEPAD_BUTTON_NAMES.includes(name)) return { device: 'gamepad', name }
  }
  if (/^[A-Za-z][A-Za-z0-9]*$/.test(input)) return { device: 'keyboard', code: input }
  return null
}

/** The input an action holds on the parsed device, for the conflict check. */
const holdsDevice = (binding: ActionBinding, input: RebindInput): boolean => {
  if (input.device === 'keyboard') return binding.keyboard === input.code
  if (input.device === 'mouse') return binding.mouse === input.button
  return binding.gamepad === input.name
}

const isActionBinding = (value: unknown): value is ActionBinding => {
  if (typeof value !== 'object' || value === null) return false
  const binding = value as Record<string, unknown>
  return (
    (binding.keyboard === null || typeof binding.keyboard === 'string') &&
    (binding.mouse === null ||
      (typeof binding.mouse === 'number' && Number.isInteger(binding.mouse) && binding.mouse >= 0)) &&
    (binding.gamepad === null ||
      (typeof binding.gamepad === 'string' && GAMEPAD_BUTTON_NAMES.includes(binding.gamepad)))
  )
}

/** A stored table validates when it holds exactly the row's actions with well-shaped bindings. */
const isValidTable = (value: unknown): value is BindingsTable => {
  if (typeof value !== 'object' || value === null) return false
  const table = value as Record<string, unknown>
  if (Object.keys(table).length !== BIND_ACTIONS.length) return false
  for (const action of BIND_ACTIONS) {
    if (!isActionBinding(table[action])) return false
  }
  return true
}

const readStorage = (): string | null => {
  if (typeof localStorage === 'undefined') return null
  try {
    return localStorage.getItem(BINDINGS_STORAGE_KEY)
  } catch {
    return null
  }
}

/** A fresh copy of the defaults. */
export function defaultBindings(): BindingsTable {
  const table: Record<string, ActionBinding> = {}
  for (const action of BIND_ACTIONS) table[action] = { ...DEFAULTS[action] }
  return table
}

/** The stored table when it validates, the defaults when it is missing or malformed. */
export function loadBindings(): BindingsTable {
  const raw = readStorage()
  if (raw === null) return defaultBindings()
  try {
    const parsed: unknown = JSON.parse(raw)
    return isValidTable(parsed) ? parsed : defaultBindings()
  } catch {
    return defaultBindings()
  }
}

let current: BindingsTable = loadBindings()

const listeners = new Set<(table: BindingsTable) => void>()

const persist = (): void => {
  if (typeof localStorage === 'undefined') return
  try {
    localStorage.setItem(BINDINGS_STORAGE_KEY, JSON.stringify(current))
  } catch {
    // Storage full or unavailable: the session keeps the table in memory.
  }
}

const notify = (): void => {
  for (const listener of listeners) listener(current)
}

/** The table every reader sees: the stored one when it loaded, the defaults otherwise. */
export function currentBindings(): BindingsTable {
  return current
}

/**
 * Rebind an action to a free key or button. A taken input refuses
 * `BINDING_CONFLICT` and names the holder; the change persists and notifies
 * the listeners, so the input system rebuilds its maps.
 */
export function rebind(action: BindAction, input: string): RebindResult {
  const parsed = parseRebindInput(input)
  if (parsed === null) return { ok: false, error: 'UNKNOWN_INPUT' }
  for (const other of BIND_ACTIONS) {
    if (other === action) continue
    if (holdsDevice(current[other], parsed)) {
      return { ok: false, error: 'BINDING_CONFLICT', holder: other }
    }
  }
  const binding = current[action]
  const next: ActionBinding = {
    keyboard: parsed.device === 'keyboard' ? parsed.code : binding.keyboard,
    mouse: parsed.device === 'mouse' ? parsed.button : binding.mouse,
    gamepad: parsed.device === 'gamepad' ? parsed.name : binding.gamepad,
  }
  current = { ...current, [action]: next }
  persist()
  notify()
  return { ok: true }
}

/** Reset restores the defaults and drops the stored table. */
export function resetBindings(): void {
  current = defaultBindings()
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.removeItem(BINDINGS_STORAGE_KEY)
    } catch {
      // The session keeps the defaults in memory.
    }
  }
  notify()
}

/** Listen for table changes; the input system rebuilds its maps. Returns the unsubscribe. */
export function onBindingsChange(listener: (table: BindingsTable) => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

const KEY_SPECIALS: Readonly<Record<string, string>> = {
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  Space: 'Space',
  Escape: 'Esc',
  Enter: 'Enter',
  Tab: 'Tab',
  Pause: 'Pause',
  BracketLeft: '[',
  BracketRight: ']',
}

const keyLabel = (code: string): string => {
  const special = KEY_SPECIALS[code]
  if (special !== undefined) return special
  const letter = /^Key([A-Z])$/.exec(code)
  if (letter !== null) return letter[1]
  return code
}

/** The action's inputs as the settings panel shows them: 'F', 'E + Pad A', 'Mouse 1', 'None'. */
export function describeBinding(action: BindAction): string {
  const binding = current[action]
  const parts: string[] = []
  if (binding.keyboard !== null) parts.push(keyLabel(binding.keyboard))
  if (binding.mouse !== null) parts.push(mouseLabel(binding.mouse).replace('Mouse', 'Mouse '))
  if (binding.gamepad !== null) parts.push(`Pad ${binding.gamepad}`)
  return parts.length > 0 ? parts.join(' + ') : 'None'
}
