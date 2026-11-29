// <GAME-ENVIRONMENT-LIGHTING-R001>
// Global lighting system

import { type Color3, type LightConfig } from '../types.js';

/** Default global lighting configuration. */
const DEFAULT_GLOBAL_LIGHT: LightConfig = {
  type: 'directional',
  color: { r: 1.0, g: 1.0, b: 0.95 },
  intensity: 1.0,
  direction: { x: 0.5, y: 0.8, z: 0.3 },
  enabled: true,
};

/** Current global lighting state. */
const globalLight: LightConfig = { ...DEFAULT_GLOBAL_LIGHT };

/**
 * Sets the global lighting color and intensity.
 * @param color - The global light color.
 * @param intensity - The global light intensity.
 */
export function setGlobalLighting(color: Color3, intensity: number): void {
  globalLight.color = { r: color.r, g: color.g, b: color.b };
  globalLight.intensity = Math.max(0, intensity);
}

/**
 * Returns the current global lighting configuration.
 */
export function getGlobalLighting(): LightConfig {
  return { ...globalLight };
}
