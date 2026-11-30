// GAME-ENVIRONMENT-SHADOWS-R003 — Shadow distance setting

import { getShadowCastController } from './cast.ts';

/**
 * Set the maximum render distance for all shadows.
 * @param distance - Maximum distance in world units
 */
export function setShadowMaxDistance(distance: number): boolean {
  if (distance <= 0 || distance > 200) return false;

  const controller = getShadowCastController();
  const objects = controller.getCastingObjects();
  for (const obj of objects) {
    const config = controller.getShadowConfig(obj);
    if (config) {
      config.maxDistance = distance;
    }
  }
  return true;
}

/**
 * Get the current maximum shadow distance.
 */
export function getShadowMaxDistance(): number {
  const controller = getShadowCastController();
  const firstConfig = controller.getShadowConfig(controller.getCastingObjects()[0] ?? '');
  return firstConfig?.maxDistance ?? 50;
}
