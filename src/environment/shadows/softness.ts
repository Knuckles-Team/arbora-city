// GAME-ENVIRONMENT-SHADOWS-R002 — Shadow softness setting

import { getShadowCastController } from './cast.ts';

/**
 * Set the softness for a specific object's shadow.
 * @param objectId - The object identifier
 * @param softness - Softness value [0 = sharp, 1 = fully soft]
 */
export function setShadowSoftness(objectId: string, softness: number): boolean {
  const controller = getShadowCastController();
  const config = controller.getShadowConfig(objectId);
  if (!config) return false;

  if (softness < 0 || softness > 1) return false;
  config.softness = Math.round(softness * 100) / 100;
  return true;
}

/**
 * Get the softness value for an object's shadow.
 */
export function getShadowSoftness(objectId: string): number {
  const controller = getShadowCastController();
  const config = controller.getShadowConfig(objectId);
  return config?.softness ?? 0.3;
}
