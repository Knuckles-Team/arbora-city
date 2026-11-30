// GAME-ENVIRONMENT-FOG-R002 — Fog density setting

import { getFogTypeController } from './type.ts';

/**
 * Set the fog density. Must be in range [0, 1].
 * Higher density = thicker fog.
 */
export function setFogDensity(density: number): boolean {
  const controller = getFogTypeController();
  const config = controller.getConfig();

  if (density < 0 || density > 1) {
    return false;
  }

  config.density = Math.round(density * 1000) / 1000;
  return true;
}

/**
 * Get the current fog density.
 */
export function getFogDensity(): number {
  return getFogTypeController().getConfig().density;
}
