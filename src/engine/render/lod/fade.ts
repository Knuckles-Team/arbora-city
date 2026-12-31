// spec: CITY-RENDER-R008.3
/**
 * @file fade.ts
 * @description LOD transitions fade. A level change cross-fades the two meshes
 * with a dither pattern over 250 ms. The duration runs from 0 to 1000 ms.
 * Reduced-motion settings keep the fade and never shorten it below 100 ms.
 * Both meshes draw only while the fade runs. Caller chain: `switchLod` ->
 * `fadeLod(object, durationMs)`.
 */

/** LOD fade state. */
export interface LODFadeState {
  /** Object identifier. */
  objectId: string
  /** Current fade progress [0, 1]. */
  progress: number
  /** Fade duration in milliseconds. */
  duration: number
  /** Whether the fade is active. */
  active: boolean
}

/** The default cross-fade of a level change: 250 ms. */
export const DEFAULT_FADE_MS = 250
/** The shortest duration a fade runs: 0 ms. */
export const FADE_MIN_MS = 0
/** The longest duration a fade runs: 1000 ms. */
export const FADE_MAX_MS = 1000
/** Reduced motion keeps the fade and never shortens it below 100 ms. */
export const REDUCED_MOTION_MIN_MS = 100

/** Active fades keyed by object ID. */
const _fades: Map<string, LODFadeState> = new Map()
/** The reduced-motion setting. */
let _reducedMotion = false

/** The reduced-motion setting: it keeps the fade, never below 100 ms. */
export function setReducedMotion(enabled: boolean): void {
  _reducedMotion = enabled
}

/**
 * Start the cross-fade of one object's level change. The duration runs from 0
 * to 1000 ms and is clamped into that range; under reduced motion it is
 * never below 100 ms.
 */
export function fadeLod(objectId: string, durationMs: number = DEFAULT_FADE_MS): void {
  let duration = Math.min(FADE_MAX_MS, Math.max(FADE_MIN_MS, durationMs))
  if (_reducedMotion) duration = Math.max(duration, REDUCED_MOTION_MIN_MS)
  _fades.set(objectId, { objectId, progress: 0, duration, active: true })
}

/**
 * Update fade progress for all active fades.
 * @param deltaTimeMs - Time since last frame in milliseconds.
 */
export function updateLODFades(deltaTimeMs: number): void {
  for (const fade of _fades.values()) {
    if (!fade.active) continue
    if (fade.duration <= 0) {
      fade.progress = 1
      fade.active = false
      continue
    }
    fade.progress += deltaTimeMs / fade.duration
    if (fade.progress >= 1) {
      fade.progress = 1
      fade.active = false
    }
  }
}

/**
 * The opacity factor of the from-level mesh: 1 before the fade, 0 once it
 * ran. The two meshes draw only while the fade runs (`isFading`).
 */
export function getLODFadeOpacity(objectId: string): number {
  const fade = _fades.get(objectId)
  if (!fade) return 1
  return 1 - easeInOut(fade.progress)
}

/** The fade state for an object, if any. */
export function getFadeState(objectId: string): LODFadeState | null {
  return _fades.get(objectId) ?? null
}

/** True while the object's fade runs. */
export function isFading(objectId: string): boolean {
  const fade = _fades.get(objectId)
  return fade !== undefined && fade.active
}

/** Clear all fade animations. */
export function clearFades(): void {
  _fades.clear()
}

/** Ease-in-out. */
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t
}
