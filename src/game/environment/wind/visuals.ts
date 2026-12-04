// CITY-RENDER-R010.1 — Wind visual effects

import { dsin } from '../../../engine/arch/detmath'
/**
 * Wind visual effect state.
 */
export interface WindVisualState {
  /** Tree sway angle in radians. */
  treeSway: number;
  /** Dust particle intensity [0, 1]. */
  dustIntensity: number;
  /** Grass bend angle in radians. */
  grassBend: number;
  /** Whether wind particles (leaves, dust) are active. */
  particlesActive: boolean;
}

/**
 * Initialize wind visual state.
 */
export function createWindVisualState(): WindVisualState {
  return {
    treeSway: 0,
    dustIntensity: 0,
    grassBend: 0,
    particlesActive: false,
  };
}

/**
 * Update wind visual effects based on wind strength.
 */
export function updateWindVisuals(
  state: WindVisualState,
  windStrength: number,
  _deltaTime: number
): WindVisualState {
  // Tree sway: proportional to wind strength
  state.treeSway = (windStrength / 10) * 0.15 * dsin((Date.now() * 0.002) % (Math.PI * 2));

  // Dust intensity: only at high wind
  state.dustIntensity = windStrength > 5 ? (windStrength - 5) / 5 : 0;

  // Grass bend
  state.grassBend = (windStrength / 10) * 0.1 * dsin((Date.now() * 0.003) % (Math.PI * 2));

  // Particles active when wind is significant
  state.particlesActive = windStrength > 2;

  return state;
}
