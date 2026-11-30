// GAME-ENVIRONMENT-AO-R002 — Ambient occlusion strength setting

import { getAOTypeController } from './type.ts';

/**
 * Set the AO strength value. Must be in range [0, 1].
 * 0 = no occlusion, 1 = maximum darkness in crevices.
 */
export function setAOSTrength(strength: number): boolean {
  const controller = getAOTypeController();
  const config = controller.getConfig();

  if (strength < 0 || strength > 1) {
    return false;
  }

  config.strength = Math.round(strength * 100) / 100;
  return true;
}

/**
 * Get the current AO strength value.
 */
export function getAOSTrength(): number {
  return getAOTypeController().getConfig().strength;
}

/**
 * Clamp AO strength to valid range [0, 1].
 */
export function clampAOSTrength(strength: number): number {
  return Math.max(0, Math.min(1, strength));
}
