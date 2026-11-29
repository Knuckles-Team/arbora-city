// GAME-ANIMATIONS-WEAPON-R006 — Play weapon holster animation when switching away

import { playAnimation, AnimationState } from '../core/index.js';

/**
 * Play weapon holster animation.
 * Triggers the holster animation when switching to a different weapon.
 * @param characterId — the character identifier
 * @param weaponName — the weapon being holstered
 * @returns true if holster animation played
 */
export function playWeaponHolster(characterId: string, weaponName: string): boolean {
  if (!weaponName || typeof weaponName !== 'string') {
    return false;
  }

  const holsterAnim = `holster_${weaponName}`;
  playAnimation(characterId, holsterAnim);
  return true;
}

/**
 * Get the holster animation name for a weapon.
 * @param weaponName — the weapon identifier
 * @returns the animation name
 */
export function getHolsterAnimation(weaponName: string): string {
  return `holster_${weaponName}`;
}
