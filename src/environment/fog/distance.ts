// GAME-ENVIRONMENT-FOG-R003 — Fog distance (near/far clipping)

import { getFogTypeController } from './type.ts';

/**
 * Set the fog near and far clipping distances.
 * @param near - Distance at which fog begins (world units)
 * @param far - Distance at which fog is fully opaque
 */
export function setFogDistance(near: number, far: number): boolean {
  const controller = getFogTypeController();
  const config = controller.getConfig();

  if (near < 0 || far <= near) {
    return false;
  }

  config.near = near;
  config.far = far;
  return true;
}

/**
 * Get the current fog distance range.
 */
export function getFogDistance(): { near: number; far: number } {
  const config = getFogTypeController().getConfig();
  return { near: config.near, far: config.far };
}
