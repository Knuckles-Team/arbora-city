// GAME-ANIMATIONS-WEAPON-R002 — Play weapon draw animation when switching to a weapon

import { playAnimation, AnimationState } from '../core/index.js';

/**
 * Play weapon draw animation.
 * Animates the weapon being drawn from a holster or back.
 * @param characterId — the character identifier
 * @param weaponName — the weapon being drawn
 * @returns true if draw animation played
 */
export function playWeaponDraw(characterId: string, weaponName: string): boolean {
  if (!weaponName || typeof weaponName !== 'string') {
    return false;
  }

  const drawAnim = `draw_${weaponName}`;
  playAnimation(characterId, drawAnim);
  return true;
}

/**
 * Get the draw animation name for a weapon.
 * @param weaponName — the weapon identifier
 * @returns the animation name
 */
export function getDrawAnimation(weaponName: string): string {
  return `draw_${weaponName}`;
}
