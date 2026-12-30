// spec: CITY-RENDER-R005.4
/**
 * @file probe.ts
 * @description CITY-RENDER-R005.4: the environment probe bake. A probe is
 * a cube map of the sky, terrain and nearby buildings at LOD2 — six
 * faces, one face per frame, so a full bake takes six frames. Quality
 * sets the face size: 64 px on the low tier, 128 px on the mid tier and
 * 256 px on the high tier. A 256 px half-float probe uses 3 MB. The
 * module states the bake's data and mechanics; the transition lives in
 * the `updateProbe` step of the reflections module, and the same input
 * gives the same output.
 */
import type { QualityTier } from '../arch/profiles'

/** The cube's six faces. */
export const PROBE_FACES = 6

/** The face size per quality tier: 64 px low, 128 px mid, 256 px high. */
export const PROBE_FACE_PX: Record<QualityTier, number> = { low: 64, medium: 128, high: 256 }

/** One pixel of the probe: four half-float channels of two bytes each. */
export const PROBE_BYTES_PER_PIXEL = 8

/** The sun must move more than this many degrees to rebake the probe. */
export const SUN_REBAKE_DEG = 5

/** The probe rebakes at least this often, in game minutes. */
export const REBAKE_MINUTES = 60

/** Radians per degree. */
const RAD_PER_DEG = Math.PI / 180

/** The sun as the probe sees it: azimuth and elevation in degrees. */
export interface ProbeSun {
  azimuth: number
  elevation: number
}

/**
 * The probe's bake state: the tier, the phase, the faces baked so far,
 * and the sky the current bake began from — the sun, the weather type
 * and the game minute at the bake's start.
 */
export interface ProbeState {
  tier: QualityTier
  phase: 'baking' | 'baked'
  /** The faces baked in the current bake, 0 to 6. */
  facesDone: number
  /** The sun the current bake began from. */
  sun: ProbeSun
  /** The weather type the current bake began from. */
  weather: string
  /** The game minute the current bake began at. */
  sinceMinute: number
}

/** Start a bake at the given sky, weather and minute: no face baked yet. */
export function createProbe(tier: QualityTier, sky: ProbeSun, weather: string, gameMinutes: number): ProbeState {
  return { tier, phase: 'baking', facesDone: 0, sun: { ...sky }, weather, sinceMinute: gameMinutes }
}

/**
 * The bytes a probe of one face size uses: six faces of half-float RGBA.
 * A 256 px probe uses 3 MB — 6 by 256 by 256 by 8 bytes.
 */
export function probeBytes(facePx: number): number {
  return PROBE_FACES * facePx * facePx * PROBE_BYTES_PER_PIXEL
}

/** The degrees between two sun positions — the angle their directions span. */
export function sunMovedDeg(from: ProbeSun, to: ProbeSun): number {
  const sinFrom = Math.sin(from.elevation * RAD_PER_DEG)
  const cosFrom = Math.cos(from.elevation * RAD_PER_DEG)
  const sinTo = Math.sin(to.elevation * RAD_PER_DEG)
  const cosTo = Math.cos(to.elevation * RAD_PER_DEG)
  const dot = sinFrom * sinTo + cosFrom * cosTo * Math.cos((from.azimuth - to.azimuth) * RAD_PER_DEG)
  return Math.acos(Math.min(1, Math.max(-1, dot))) / RAD_PER_DEG
}

/** Bake one more face of the current bake: a baked probe stands. */
export function bakeFace(state: ProbeState): ProbeState {
  if (state.phase === 'baked') return state
  const facesDone = Math.min(state.facesDone + 1, PROBE_FACES)
  return { ...state, facesDone, phase: facesDone >= PROBE_FACES ? 'baked' : 'baking' }
}
