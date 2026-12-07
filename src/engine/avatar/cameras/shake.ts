/**
 * @file shake.ts
 * @description The camera shake of CITY-AVATAR-R016: events add trauma —
 * landing 0.2, collision 0.4, explosion 0.8 — capped at 1 and decaying at
 * 1.2 per second; the offset is trauma squared times 0.05 rad of rotation
 * and 0.04 m of translation, each times the policy's shake scale and one
 * seeded noise value driving both axes. The noise is value noise on a
 * seeded 50 ms lattice from the one generator mulberry32, the first
 * lattice value of each event forced to +1, so an event's onset is the
 * offset's envelope. Reduced motion zeroes the offset through the
 * policy's shake scale while the trauma still tracks. The offset buffer is
 * written in place, so the per-frame path allocates nothing
 * (CITY-ARCH-R017). The caller applies the offset after collision, so the
 * shake never moves the camera into a wall; the roll damping stays the job
 * of the spring of CITY-AVATAR-R025.
 */
// spec: CITY-AVATAR-R016
import type { MotionPolicy } from '../../access/motion'
import { DEFAULT_SEED, mulberry32 } from '../../core/prng'

/** The landing event's trauma. */
export const LANDING_TRAUMA = 0.2
/** The collision event's trauma. */
export const COLLISION_TRAUMA = 0.4
/** The explosion event's trauma. */
export const EXPLOSION_TRAUMA = 0.8

/** The trauma the decay empties per second. */
const TRAUMA_DECAY_PER_SEC = 1.2
/** The rotation amplitude in radians at full trauma. */
const MAX_SHAKE_ROTATION_RAD = 0.05
/** The translation amplitude in metres at full trauma. */
const MAX_SHAKE_TRANSLATION_M = 0.04
/** The noise lattice step in milliseconds. */
const NOISE_STEP_MS = 50

/** The shake offset: a rotation in radians and a translation in metres. */
export interface ShakeOffset {
  rotationRad: number
  translationM: number
}

export interface ShakeOptions {
  /** The noise seed; `DEFAULT_SEED` when none is given. */
  readonly seed?: number
  /** The motion policy; its `shakeScale` scales the offset (0 under reduced motion). */
  readonly policy?: MotionPolicy
}

/** The shake system: one trauma, one noise clock, one offset buffer. */
export interface ShakeSystem {
  /** Adds the event's trauma, capped at 1, and restarts the noise clock. */
  shake(amount: number): void
  /** Decays the trauma at 1.2 per second and advances the noise clock. */
  update(dtMs: number): void
  /** The current offset, written in place. */
  offset(): ShakeOffset
  /** The current trauma, 0 through 1. */
  readonly trauma: number
}

/** Creates the shake system of CITY-AVATAR-R016. */
export function createShake(options: ShakeOptions = {}): ShakeSystem {
  const seed = options.seed ?? DEFAULT_SEED
  const scale = options.policy?.shakeScale ?? 1
  const noise = mulberry32(seed)
  let traumaM = 0
  let clockMs = 0
  /** The seeded lattice of the current event's noise; the first value is the +1 kick. */
  let lattice: number[] = [1]
  /** The offset buffer the getter returns; written in place, never reallocated. */
  const out: ShakeOffset = { rotationRad: 0, translationM: 0 }

  /** The seeded value noise at `ms`, within [-1, 1]; lattice values draw lazily. */
  function noiseAt(ms: number): number {
    const i = Math.floor(ms / NOISE_STEP_MS)
    while (lattice.length <= i + 1) {
      lattice.push(2 * noise() - 1)
    }
    const t = (ms - i * NOISE_STEP_MS) / NOISE_STEP_MS
    const a = lattice[i]
    const b = lattice[i + 1]
    return a + (b - a) * t
  }

  return {
    shake(amount: number): void {
      traumaM = Math.min(1, traumaM + amount)
      clockMs = 0
      lattice = [1]
    },
    update(dtMs: number): void {
      traumaM = Math.max(0, traumaM - TRAUMA_DECAY_PER_SEC * (dtMs / 1000))
      clockMs += dtMs
    },
    offset(): ShakeOffset {
      const energy = traumaM * traumaM * scale
      if (energy === 0) {
        // Zero energy reads as +0 on both axes, free of signed zero.
        out.rotationRad = 0
        out.translationM = 0
        return out
      }
      const value = energy * noiseAt(clockMs)
      out.rotationRad = value * MAX_SHAKE_ROTATION_RAD
      out.translationM = value * MAX_SHAKE_TRANSLATION_M
      return out
    },
    get trauma(): number {
      return traumaM
    },
  }
}