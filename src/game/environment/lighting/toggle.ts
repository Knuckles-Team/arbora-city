// <CITY-RENDER-R005.1>
// Light toggle system

import { type LightConfig } from '../types.js';

/**
 * Toggles all lights on or off.
 * @param lights - Array of light configs.
 * @param enable - Whether to enable all lights.
 */
export function toggleAllLights(lights: LightConfig[], enable: boolean): void {
  for (const light of lights) {
    light.enabled = enable;
  }
}
