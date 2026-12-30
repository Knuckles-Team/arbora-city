// spec: CITY-RENDER-R007.9
/**
 * @file aberration.ts
 * @description CITY-RENDER-R007.9: chromatic aberration is a small edge
 * offset. The colour channels separate toward the screen edge by 0 to
 * 0.003 of the screen width, starting at 0.0008. It runs on the high
 * tier only, off under the reduced-motion setting and in photo mode.
 * Damage and warp feedback may raise it for 0.5 s. Caller chain:
 * `runPostPipeline -> aberrationPass` — this row owns the pure module
 * and the parameters; the wiring row that owns the frame runs the GPU
 * separation.
 */
import type { QualityTier } from '../arch/profiles'

/** The widest the colour channels separate: 0.003 of the screen width. */
export const ABERRATION_OFFSET_MAX = 0.003

/** The offset the pass starts at: 0.0008 of the screen width. */
export const ABERRATION_OFFSET_DEFAULT = 0.0008

/** Damage and warp feedback may raise the offset for 0.5 s. */
export const ABERRATION_RAISE_MS = 500

/**
 * The aberration parameters: the edge offset as a fraction of the screen
 * width, clamped to 0 to 0.003.
 */
export interface AberrationParams {
  offset: number
}

/** The frame context the pass decides against: the tier, photo mode and reduced motion. */
export interface AberrationContext {
  tier: QualityTier
  photo: boolean
  reducedMotion: boolean
}

/** Clamps an edge offset to 0 to 0.003 of the screen width. */
export function clampAberrationOffset(offset: number): number {
  return Math.min(ABERRATION_OFFSET_MAX, Math.max(0, offset))
}

/** The aberration parameters: the row's default, the offset clamped. */
export function createAberrationParams(overrides: Partial<AberrationParams> = {}): AberrationParams {
  return {
    offset: clampAberrationOffset(overrides.offset ?? ABERRATION_OFFSET_DEFAULT),
  }
}

/**
 * The offset aberration runs at: damage and warp feedback may raise it
 * to the maximum; otherwise it starts at the row's default. The 0.5 s
 * timing of the raise belongs to the feedback rows.
 */
export function aberrationOffsetFor(damageRaised: boolean): number {
  return damageRaised ? ABERRATION_OFFSET_MAX : ABERRATION_OFFSET_DEFAULT
}

/**
 * One frame of the aberration pass: it runs on the high tier only, off
 * under the reduced-motion setting and in photo mode; a zero offset adds
 * no separation and skips the pass. The GPU separation itself belongs
 * to the wiring row that owns the frame.
 */
export function aberrationPass(params: AberrationParams, context: AberrationContext): boolean {
  return (
    context.tier === 'high' && !context.photo && !context.reducedMotion && params.offset > 0
  )
}
