// CITY-RENDER-R005.2 — Stars rendering at night

import { dsin } from '../../../engine/arch/detmath'
/**
 * A single star in the night sky.
 */
export interface Star {
  /** Azimuth angle in degrees [0, 360). */
  azimuth: number;
  /** Elevation angle in degrees [0, 90]. */
  elevation: number;
  /** Brightness [0.3, 1.0]. */
  brightness: number;
  /** Star type: 'white', 'blue', 'yellow', 'red'. */
  color: string;
  /** Whether the star is twinkling. */
  twinkling: boolean;
  /** Twinkle phase offset. */
  twinklePhase: number;
}

/**
 * Generate a deterministic set of stars.
 */
export function generateStars(count: number, seed: number): Star[] {
  const stars: Star[] = [];
  const colors: Array<'white' | 'blue' | 'yellow' | 'red'> = ['white', 'blue', 'yellow', 'red'];

  let rng = seed;
  const nextRng = () => {
    rng = (rng * 16807 + 0) % 2147483647;
    return rng / 2147483647;
  };

  for (let i = 0; i < count; i++) {
    stars.push({
      azimuth: nextRng() * 360,
      elevation: nextRng() * 90,
      brightness: 0.3 + nextRng() * 0.7,
      color: colors[Math.floor(nextRng() * colors.length)],
      twinkling: nextRng() > 0.3,
      twinklePhase: nextRng() * Math.PI * 2,
    });
  }

  return stars;
}

/**
 * Check if a star is visible at the given elevation (accounts for atmospheric scattering).
 */
export function isStarVisible(star: Star, sunElevation: number): boolean {
  // Stars are only visible when sun is well below horizon
  if (sunElevation > -6) return false;
  // Stars near the horizon are obscured by atmosphere
  if (star.elevation < 5) return false;
  return true;
}

/**
 * Get the visible brightness of a twinkling star.
 */
export function getStarBrightness(star: Star, time: number): number {
  if (!star.twinkling) return star.brightness;
  // Simple sine-based twinkle
  const t = (time * 3 + star.twinklePhase) % (Math.PI * 2);
  return star.brightness * (0.7 + 0.3 * dsin(t));
}
