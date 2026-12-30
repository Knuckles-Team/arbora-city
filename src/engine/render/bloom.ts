// spec: CITY-RENDER-R007.2
/**
 * @file bloom.ts
 * @description CITY-RENDER-R007.2: bloom has intensity, threshold, colour
 * and area. Bloom intensity runs from 0 to 2 and starts at 0.4; the
 * threshold is a luminance of 0.9 in the HDR buffer and gates the glow;
 * the colour tints the glow and starts white; the area is a 5-level mip
 * chain at half resolution with a radius of 0.6. Bloom is off on the low
 * tier. Night lamps and emissive windows are the main sources. Caller
 * chain: `runPostPipeline -> bloomPass`; this row owns the pure module
 * and the parameters, and the wiring row (CITY-RENDER-R007.10) owns the
 * frame and the GPU mip chain.
 */
import type { QualityTier } from '../arch/profiles'

/** The bloom intensity the pass starts at: it runs from 0 to 2. */
export const BLOOM_INTENSITY_DEFAULT = 0.4

/** The bloom intensity upper bound. */
export const BLOOM_INTENSITY_MAX = 2

/** The bloom threshold: a luminance of 0.9 in the HDR buffer. */
export const BLOOM_THRESHOLD_LUMINANCE = 0.9

/** The bloom area: a 5-level mip chain. */
export const BLOOM_LEVELS = 5

/** The bloom blur radius. */
export const BLOOM_RADIUS = 0.6

/** The first mip level renders at half resolution. */
export const BLOOM_HALF_RESOLUTION = 0.5

/** The bloom colour the glow starts at: white. */
export const BLOOM_COLOUR_DEFAULT: BloomColour = { r: 1, g: 1, b: 1 }

/** The glow tint: a colour with red, green and blue channels. */
export interface BloomColour {
  r: number
  g: number
  b: number
}

/**
 * The bloom parameters: the intensity (0 to 2), the threshold luminance
 * (0.9 in the HDR buffer), the glow tint (white), the mip chain levels
 * (5) and the blur radius (0.6).
 */
export interface BloomParams {
  intensity: number
  threshold: number
  colour: BloomColour
  levels: number
  radius: number
}

/** Clamps a bloom intensity to 0 to 2. */
export function clampBloomIntensity(intensity: number): number {
  return Math.min(BLOOM_INTENSITY_MAX, Math.max(0, intensity))
}

/** The bloom parameters: the row's defaults, the intensity clamped. */
export function createBloomParams(overrides: Partial<BloomParams> = {}): BloomParams {
  return {
    intensity: clampBloomIntensity(overrides.intensity ?? BLOOM_INTENSITY_DEFAULT),
    threshold: overrides.threshold ?? BLOOM_THRESHOLD_LUMINANCE,
    colour: overrides.colour ?? BLOOM_COLOUR_DEFAULT,
    levels: overrides.levels ?? BLOOM_LEVELS,
    radius: overrides.radius ?? BLOOM_RADIUS,
  }
}

/**
 * The glow a pixel adds: none at or below the threshold luminance, and
 * `(luminance - threshold) * intensity` above it — the threshold gates
 * the glow and the intensity scales it.
 */
export function bloomGlow(luminance: number, params: BloomParams): number {
  return luminance > params.threshold ? (luminance - params.threshold) * params.intensity : 0
}

/**
 * One frame of the bloom pass: the low tier skips it, the higher tiers
 * run the 5-level half-resolution mip chain with the row's radius; a
 * pass with no mip levels has no area and runs nothing. The GPU chain
 * itself belongs to the wiring row that owns the frame.
 */
export function bloomPass(params: BloomParams, tier: QualityTier): boolean {
  return tier !== 'low' && params.levels > 0
}
