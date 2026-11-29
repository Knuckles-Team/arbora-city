// GAME-ANIMATIONS-WEAPON-R003 — Play weapon fire animation when shooting

import { playAnimation, AnimationState, registerEvent } from '../core/index.js';

/**
 * Play weapon fire animation.
 * Triggers the weapon recoil/fire animation when the player shoots.
 * @param characterId — the character identifier
 * @param weaponName — the weapon firing
 * @returns true if fire animation played
 */
export function playWeaponFire(characterId: string, weaponName: string): boolean {
  if (!weaponName || typeof weaponName !== 'string') {
    return false;
  }

  const fireAnim = `fire_${weaponName}`;
  playAnimation(characterId, fireAnim);

  // Register muzzle flash event at frame 0.05 (early in the fire animation)
  registerEvent(fireAnim, 0.05, 'muzzle_flash');

  return true;
}

/**
 * Check if a weapon is currently firing.
 * @param characterId — the character identifier
 * @param weaponName — the weapon identifier
 * @returns true if the weapon fire animation is active
 */
export function isFiring(characterId: string, weaponName: string): boolean {
  const fireAnim = `fire_${weaponName}`;
  const state = globalState.get(characterId);
  return state?.currentAnimation === fireAnim;
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
