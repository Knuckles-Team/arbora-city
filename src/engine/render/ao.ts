// spec: CITY-RENDER-R005.5
/**
 * @file ao.ts
 * @description CITY-RENDER-R005.5: ambient occlusion is baked, with an
 * optional screen-space term. The AO type is none, baked or screen-space.
 * Baked AO is the vertex colour `COLOR_0` of CITY-KIT-R006 and is always
 * on — it needs no pass of its own. Screen-space AO runs on the high tier
 * only, with radius 0.5 m, 8 samples at half resolution. AO strength runs
 * from 0 to 1 and starts at 0.6. The screen-space term updates when the
 * camera moves more than 0.05 m — at most once per 1/30 s — and keeps its
 * last frame otherwise, so a still camera runs none. Caller chain:
 * `runPostPipeline -> aoPass(camera, depth)`; this row owns the pure
 * module and the state, and the wiring rows (CITY-RENDER-R005.7 and
 * CITY-RENDER-R007.10) own the depth buffer and the frame.
 */
import type { QualityTier } from '../arch/profiles'

/** The AO strength the term starts at: it runs from 0 to 1. */
export const AO_STRENGTH_DEFAULT = 0.6

/** The screen-space AO radius in metres. */
export const AO_SCREEN_RADIUS_M = 0.5

/** The screen-space AO sample count, at half resolution. */
export const AO_SCREEN_SAMPLES = 8

/** The camera move past which the screen term updates: 0.05 m. */
const MOVE_THRESHOLD_M = 0.05

/** The slowest the screen term updates: once per 1/30 s. */
const UPDATE_INTERVAL_MS = 1000 / 30

/** The AO type: none, baked (the kit's `COLOR_0`, always on) or screen-space. */
export type AoType = 'none' | 'baked' | 'screen'

/** The camera position the update-rate rule reads. */
export interface AoCamera {
  x: number
  z: number
}

/**
 * The AO state: the clamped strength, the screen updates run so far,
 * whether the screen term has a frame, the camera position the last
 * update was measured from and the ms of that update. The module holds no
 * stored state — `aoPass` returns a new state for the same input.
 */
export interface AoState {
  /** The AO strength, clamped to 0 to 1. */
  strength: number
  /** The screen-space updates run so far. */
  updates: number
  /** Whether the screen term has a frame to keep. */
  hasTerm: boolean
  /** The camera position the last frame was measured from; null before the first. */
  lastCamera: AoCamera | null
  /** The ms of the last screen update; null before the first. */
  lastUpdateMs: number | null
}

/** Clamps an AO strength to 0 to 1. */
export function clampAoStrength(strength: number): number {
  return Math.min(1, Math.max(0, strength))
}

/** The opening AO state: the default strength, no term, no update. */
export function createAoState(strength: number = AO_STRENGTH_DEFAULT): AoState {
  return { strength: clampAoStrength(strength), updates: 0, hasTerm: false, lastCamera: null, lastUpdateMs: null }
}

/**
 * One frame of the AO pass: the screen-space term runs on the high tier
 * only, and updates when the camera moves more than 0.05 m — at most once
 * per 1/30 s — keeping its last frame otherwise. The first frame records
 * the camera and runs no update, so a still camera runs none; a move past
 * the threshold runs one. Baked and none AO types run no screen term at
 * any tier. Returns a new state; the module holds no shared state.
 */
export function aoPass(state: AoState, camera: AoCamera, tier: QualityTier, type: AoType, nowMs: number): AoState {
  if (type !== 'screen' || tier !== 'high') return state
  if (state.lastCamera === null) {
    return { ...state, lastCamera: { x: camera.x, z: camera.z } }
  }
  const moved = Math.hypot(camera.x - state.lastCamera.x, camera.z - state.lastCamera.z) > MOVE_THRESHOLD_M
  const capped = state.lastUpdateMs !== null && nowMs - state.lastUpdateMs < UPDATE_INTERVAL_MS
  const next: AoState = { ...state, lastCamera: { x: camera.x, z: camera.z } }
  if (moved && !capped) {
    next.hasTerm = true
    next.lastUpdateMs = nowMs
    next.updates = state.updates + 1
  }
  return next
}
