// GAME-ANIMATIONS-WEAPON-R005 — Play weapon ready animation when equipping

import { playAnimation, AnimationState } from '../core/index.js';

/**
 * Play weapon ready animation.
 * Triggers the "weapon ready / raise" animation when equipping a weapon.
 * @param characterId — the character identifier
 * @param weaponName — the weapon being readied
 * @returns true if ready animation played
 */
export function playWeaponReady(characterId: string, weaponName: string): boolean {
  if (!weaponName || typeof weaponName !== 'string') {
    return false;
  }

  const readyAnim = `ready_${weaponName}`;
  playAnimation(characterId, readyAnim);
  return true;
}

/**
 * Get the ready animation name for a weapon.
 * @param weaponName — the weapon identifier
 * @returns the animation name
 */
export function getReadyAnimation(weaponName: string): string {
  return `ready_${weaponName}`;
}
