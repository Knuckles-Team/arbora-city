/**
 * @file haptics.ts
 * @description Vibration feedback is bounded and optional (CITY-AVATAR-R021):
 * hit, collision and landing effects through the gamepad's
 * `vibrationActuator` and the touch device's `navigator.vibrate`, one effect
 * at a time with a strictly stronger one replacing the current effect, muted
 * by the `vibration` setting and by reduced motion.
 */
// spec: CITY-AVATAR-R021

/** The effects the handle plays. */
export type HapticKind = 'hit' | 'collision' | 'landing'

/** The options of one `dual-rumble` effect. */
export interface HapticEffectOptions {
  readonly duration: number
  readonly strongMagnitude: number
  readonly weakMagnitude: number
}

/** The actuator seam: the gamepad's `vibrationActuator`, injected by the wiring. */
export interface HapticActuator {
  playEffect(type: 'dual-rumble', options: HapticEffectOptions): unknown
}

/** What the handle is built from. */
export interface HapticsOptions {
  /** The `vibration` setting; false mutes every effect. Default true — `CITY-HUD-R026`'s input setting fills it when that row lands. */
  readonly vibration?: boolean
  /** Reduced motion mutes every effect; the caller fills it from `MountOptions` and the motion policy. */
  readonly reducedMotion?: boolean
  /** The gamepad's `vibrationActuator`; a missing actuator is a no-op on the actuator path. */
  readonly actuator?: HapticActuator
  /** The touch seam; defaults to `navigator.vibrate` when the host has it. */
  readonly vibrate?: (ms: number) => void
}

/** The handle the caller chain reaches: a hit, collision or landing event calls `rumble`. */
export interface Haptics {
  /** Plays one bounded effect; a strictly stronger effect replaces the current one. */
  rumble(kind: HapticKind, scale?: number): void
}

/** The hit and landing durations the row states; the collision scales across 120 to 300 ms. */
const HIT_MS = 80
const LANDING_MS = 60
const COLLISION_MIN_MS = 120
const COLLISION_MAX_MS = 300
/** The row's only amplitudes: strong 0.5 and weak 0.3 on every effect. */
const STRONG_MAGNITUDE = 0.5
const WEAK_MAGNITUDE = 0.3

/** `navigator.vibrate` when the host has it, else nothing. */
function hostVibrate(ms: number): void {
  const nav =
    typeof navigator !== 'undefined'
      ? (navigator as unknown as { vibrate?: (pattern: number | number[]) => boolean })
      : undefined
  if (nav !== undefined && typeof nav.vibrate === 'function') nav.vibrate(ms)
}

/** The milliseconds one kind and scale state; an effect's strength is its duration. */
function effectMs(kind: HapticKind, scale: number): number {
  if (kind === 'hit') return HIT_MS
  if (kind === 'landing') return LANDING_MS
  const t = Math.min(1, Math.max(0, scale))
  return COLLISION_MIN_MS + (COLLISION_MAX_MS - COLLISION_MIN_MS) * t
}

/** Builds the handle; the setting false and reduced motion each mute every effect. */
export function createHaptics(options: HapticsOptions = {}): Haptics {
  const muted = options.vibration === false || options.reducedMotion === true
  const vibrate = options.vibrate ?? hostVibrate
  const actuator = options.actuator
  // The one current effect: its strength is the duration it plays for.
  let currentMs = 0
  return {
    rumble(kind: HapticKind, scale: number = 1): void {
      if (muted) return
      const ms = effectMs(kind, scale)
      // At most one effect at a time: a strictly stronger one replaces the
      // current effect, an equal or weaker arrival is ignored.
      if (ms <= currentMs) return
      currentMs = ms
      vibrate(ms)
      actuator?.playEffect('dual-rumble', {
        duration: ms,
        strongMagnitude: STRONG_MAGNITUDE,
        weakMagnitude: WEAK_MAGNITUDE,
      })
    },
  }
}
