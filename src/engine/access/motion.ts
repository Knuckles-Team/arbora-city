/**
 * @file motion.ts
 * @description The one motion policy (CITY-ACCESS-R001.1): reduced motion is
 * resolved once at mount from the media query, the mount option and the
 * accessibility setting, and every moving presentation reads the policy. The
 * policy never reaches the simulation, so replay digests are equal with it on
 * or off.
 */
// spec: CITY-ACCESS-R001.1

/** What the policy resolves from. */
export interface MotionPolicyInput {
  /** `MountOptions.reducedMotion`, passed by `createCityRuntime`. */
  readonly mountOption?: boolean
  /** The stored setting of `CITY-ACCESS-R001.6`; `CITY-ACCESS-R001.7`'s wiring fills it when that row lands. */
  readonly setting?: boolean
}

/** The policy every moving presentation reads. */
export interface MotionPolicy {
  readonly reducedMotion: boolean
  /** The mode-change fade in ms, in total — half out, half in. */
  readonly fadeMs: number
  /** Rain streaks as a fraction of the tier count. */
  readonly rainFraction: number
  /** The camera shake scale: 0 under reduced motion. */
  readonly shakeScale: number
  /** The fleet beacon holds steady with a flicker glyph instead of flickering. */
  readonly steadyBeacon: boolean
  /** Window and lamp switches happen at once. */
  readonly instantSwitches: boolean
}

/** Full motion: every presentation runs at its own pace. */
export const FULL_MOTION: MotionPolicy = {
  reducedMotion: false,
  fadeMs: 0,
  rainFraction: 1,
  shakeScale: 1,
  steadyBeacon: false,
  instantSwitches: false,
}

/** Reduced motion: the calmed presentation the row states. */
export const REDUCED_MOTION: MotionPolicy = {
  reducedMotion: true,
  fadeMs: 200,
  rainFraction: 0.25,
  shakeScale: 0,
  steadyBeacon: true,
  instantSwitches: true,
}

/** True when `prefers-reduced-motion: reduce` matches, behind a guard for hosts without the query. */
function queryMatches(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

/** The one policy: reduced motion when the query matches or either input is true. */
export function motionPolicy(input: MotionPolicyInput = {}): MotionPolicy {
  return input.mountOption === true || input.setting === true || queryMatches() ? REDUCED_MOTION : FULL_MOTION
}
