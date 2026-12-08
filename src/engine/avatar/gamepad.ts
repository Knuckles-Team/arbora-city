/**
 * @file gamepad.ts
 * @description The gamepad reader of CITY-AVATAR-R020: `readGamepad(settings)`
 * reads `navigator.getGamepads()` once per poll, picks the first pad whose
 * mapping is `standard`, and returns the sticks through a radial dead zone of
 * 0.15 rescaled so the edge of the zone reads 0 and full deflection reads 1,
 * and the triggers with a 0.05 dead zone. The `gamepadEnabled` setting —
 * `enabled` false — makes the reader return the empty state, and the dead
 * zone setting clamps to 0.05 through 0.4. A pad whose mapping is not
 * `standard` is never read. Caller chain: `inputSystem.poll()` ->
 * `readGamepad(settings)` in this file.
 */
// spec: CITY-AVATAR-R020

/** The gamepad stub the reader reads; the real `Gamepad` satisfies it. */
interface PadLike {
  readonly mapping: string
  readonly axes: readonly number[]
  readonly buttons: readonly { readonly pressed: boolean; readonly value: number }[]
}

/** The settings the reader honours. */
export interface GamepadSettings {
  /** The `gamepadEnabled` setting: false makes the reader return the empty state. */
  readonly enabled: boolean
  /** The radial stick dead zone, clamped to 0.05 through 0.4. */
  readonly deadZone: number
}

/** The settings the reader falls back to: enabled, dead zone 0.15. */
export const DEFAULT_GAMEPAD_SETTINGS: GamepadSettings = { enabled: true, deadZone: 0.15 }

/** The dead zone the setting takes at its lower and upper ends. */
export const DEAD_ZONE_MIN = 0.05
export const DEAD_ZONE_MAX = 0.4

/** The trigger dead zone the row states: a trigger at or below it reads 0. */
export const TRIGGER_DEAD_ZONE = 0.05

/** One button as the reader returns it: the trigger value dead-zoned. */
export interface GamepadButtonRead {
  pressed: boolean
  value: number
}

/** One read of the pads. The input system reuses one of these per frame, so
 * the reader writes it in place and never allocates (CITY-ARCH-R017). */
export interface GamepadRead {
  /** True when a connected standard pad was read. */
  active: boolean
  /** The stick axes, dead-zoned and rescaled, in pad order; empty when inactive. */
  axes: number[]
  /** The buttons, trigger values dead-zoned; empty when inactive. */
  buttons: GamepadButtonRead[]
}

/** The dead zone the setting takes: clamped to 0.05 through 0.4. */
const clampDeadZone = (value: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_GAMEPAD_SETTINGS.deadZone
  return value < DEAD_ZONE_MIN ? DEAD_ZONE_MIN : value > DEAD_ZONE_MAX ? DEAD_ZONE_MAX : value
}

/** The trigger read: at or below the 0.05 dead zone it reads 0, above it the value. */
const readTrigger = (value: number): number => (value <= TRIGGER_DEAD_ZONE ? 0 : value > 1 ? 1 : value)

export function readGamepad(settings: Partial<GamepadSettings> = {}, into?: GamepadRead): GamepadRead {
  const read: GamepadRead = into ?? { active: false, axes: [], buttons: [] }
  read.active = false
  read.axes.length = 0
  read.buttons.length = 0
  // spec: CITY-AVATAR-R020 — the `gamepadEnabled` setting false makes the
  // reader return the empty state.
  if ((settings.enabled ?? DEFAULT_GAMEPAD_SETTINGS.enabled) === false) return read
  const deadZone = clampDeadZone(settings.deadZone ?? DEFAULT_GAMEPAD_SETTINGS.deadZone)
  if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return read
  const pads = navigator.getGamepads() as unknown as readonly (PadLike | null)[]
  // spec: CITY-AVATAR-R020 — the first standard pad wins; a pad whose mapping
  // is not standard is never read.
  let pad: PadLike | null = null
  for (const candidate of pads) {
    if (candidate !== null && candidate.mapping === 'standard') {
      pad = candidate
      break
    }
  }
  if (pad === null) return read
  read.active = true
  // spec: CITY-AVATAR-R020 — the sticks use a radial dead zone of 0.15,
  // rescaled so the edge of the zone reads 0 and full deflection reads 1.
  const raw = pad.axes
  read.axes.length = raw.length
  for (let index = 0; index < raw.length; index += 1) {
    read.axes[index] = raw[index] ?? 0
  }
  for (let pair = 0; pair + 1 < raw.length; pair += 2) {
    const x = read.axes[pair] ?? 0
    const y = read.axes[pair + 1] ?? 0
    const magnitude = Math.sqrt(x * x + y * y)
    if (magnitude <= deadZone) {
      read.axes[pair] = 0
      read.axes[pair + 1] = 0
    } else {
      const scale = (magnitude - deadZone) / ((1 - deadZone) * magnitude)
      read.axes[pair] = x * scale
      read.axes[pair + 1] = y * scale
    }
  }
  // spec: CITY-AVATAR-R020 — the triggers read 0 to 1 with a 0.05 dead zone.
  const buttons = pad.buttons
  read.buttons.length = buttons.length
  for (let index = 0; index < buttons.length; index += 1) {
    const button = buttons[index]
    if (button === undefined) continue
    const slot = read.buttons[index] ?? { pressed: false, value: 0 }
    slot.pressed = button.pressed
    slot.value = readTrigger(button.value)
    read.buttons[index] = slot
  }
  return read
}