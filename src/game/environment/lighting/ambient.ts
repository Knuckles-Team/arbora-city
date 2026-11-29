// <GAME-ENVIRONMENT-LIGHTING-R002>
// Ambient lighting system

import { type Color3, type LightConfig } from '../types.js';

/** Default ambient lighting. */
const DEFAULT_AMBIENT: LightConfig = {
  type: 'ambient',
  color: { r: 0.3, g: 0.3, b: 0.35 },
  intensity: 0.4,
  enabled: true,
};

/** Current ambient lighting state. */
const ambientLight: LightConfig = { ...DEFAULT_AMBIENT };

/**
 * Sets the ambient lighting level.
 * @param color - The ambient light color.
 * @param intensity - The ambient light intensity.
 */
export function setAmbientLighting(color: Color3, intensity: number): void {
  ambientLight.color = { r: color.r, g: color.g, b: color.b };
  ambientLight.intensity = Math.max(0, intensity);
}

/**
 * Returns the current ambient lighting configuration.
 */
export function getAmbientLighting(): LightConfig {
  return { ...ambientLight };
}
