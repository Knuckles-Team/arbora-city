// spec: CITY-RENDER-R007.5
/**
 * @file depthOfField.ts
 * @description CITY-RENDER-R007.5: depth of field blurs by distance from
 * a focal point. The focal distance runs from 0.3 to 1000 m; the
 * aperture runs from f/1.4 to f/16; the circle of confusion grows with
 * the distance from focus and is capped at 8 px at half resolution.
 * Depth of field runs in photo mode and in dialogue cameras only, and
 * never on the low tier. Caller chain: `runPostPipeline -> dofPass` —
 * this row owns the pure module and the parameters; the wiring row that
 * owns the frame runs the GPU blur.
 */
import type { QualityTier } from '../arch/profiles'

/** The shortest focal distance the pass focuses at, in metres. */
export const DOF_FOCAL_MIN_M = 0.3

/** The longest focal distance the pass focuses at, in metres. */
export const DOF_FOCAL_MAX_M = 1000

/** The widest aperture the pass runs at: f/1.4. */
export const DOF_APERTURE_MIN = 1.4

/** The narrowest aperture the pass runs at: f/16. */
export const DOF_APERTURE_MAX = 16

/** The circle of confusion never exceeds 8 px at half resolution. */
export const DOF_MAX_BLUR_PX = 8

/** The pass renders at half resolution. */
export const DOF_HALF_RESOLUTION = 0.5

/**
 * The blur gain: the row fixes the endpoints, the growth with defocus
 * and the 8 px cap, not the gain — 4 px of blur per metre of defocus at
 * f/1.0, divided by the f-number.
 */
export const DOF_BLUR_GAIN = 4

/** The camera contexts depth of field runs in: photo mode and dialogue. */
export type DofCamera = 'game' | 'photo' | 'dialogue'

/**
 * The depth-of-field parameters: the focal distance (0.3 to 1000 m),
 * the aperture (f/1.4 to f/16) and the blur cap (8 px at half
 * resolution).
 */
export interface DofParams {
  focalDistance: number
  aperture: number
  maxBlurPx: number
}

/** The frame context the pass decides against: the tier and the camera. */
export interface DofRunContext {
  tier: QualityTier
  camera: DofCamera
}

/** Clamps a focal distance to 0.3 to 1000 m. */
export function clampFocalDistance(meters: number): number {
  return Math.min(DOF_FOCAL_MAX_M, Math.max(DOF_FOCAL_MIN_M, meters))
}

/** Clamps an aperture to f/1.4 to f/16. */
export function clampAperture(fNumber: number): number {
  return Math.min(DOF_APERTURE_MAX, Math.max(DOF_APERTURE_MIN, fNumber))
}

/** The depth-of-field parameters: the focal distance and aperture clamped to the row's ranges. */
export function createDofParams(focalDistance: number, aperture: number): DofParams {
  return {
    focalDistance: clampFocalDistance(focalDistance),
    aperture: clampAperture(aperture),
    maxBlurPx: DOF_MAX_BLUR_PX,
  }
}

/**
 * The circle of confusion a pixel gets, in px at half resolution: it
 * grows with the distance from the focal point and shrinks with the
 * aperture, and it never exceeds the 8 px cap. A pixel at the focal
 * distance gets no blur.
 */
export function circleOfConfusion(distanceM: number, params: DofParams): number {
  const defocus = Math.abs(distanceM - params.focalDistance)
  const blur = (DOF_BLUR_GAIN * defocus) / params.aperture
  return Math.min(params.maxBlurPx, blur)
}

/**
 * One frame of the depth-of-field pass: it runs in photo mode and in
 * dialogue cameras only, and never on the low tier; a pass with no
 * blur cap has no blur and runs nothing. The GPU blur itself belongs
 * to the wiring row that owns the frame.
 */
export function dofPass(params: DofParams, context: DofRunContext): boolean {
  return (
    context.tier !== 'low' &&
    (context.camera === 'photo' || context.camera === 'dialogue') &&
    params.maxBlurPx > 0
  )
}
