// GAME-ANIMATIONS-WEAPON-R004 — Play weapon reload animation

import { playAnimation, AnimationState, registerEvent } from '../core/index.js';

/**
 * Play weapon reload animation.
 * Triggers the reload animation for the given weapon.
 * @param characterId — the character identifier
 * @param weaponName — the weapon being reloaded
 * @returns true if reload animation played
 */
export function playWeaponReload(characterId: string, weaponName: string): boolean {
  if (!weaponName || typeof weaponName !== 'string') {
    return false;
  }

  const reloadAnim = `reload_${weaponName}`;
  playAnimation(characterId, reloadAnim);

  // Register reload-complete event at frame 0.8
  registerEvent(reloadAnim, 0.8, 'reload_complete');

  return true;
}

/**
 * Get the reload animation name for a weapon.
 * @param weaponName — the weapon identifier
 * @returns the animation name
 */
export function getReloadAnimation(weaponName: string): string {
  return `reload_${weaponName}`;
}

/**
 * Check if a weapon is currently reloading.
 * @param characterId — the character identifier
 * @param weaponName — the weapon identifier
 * @returns true if reloading
 */
export function isReloading(characterId: string, weaponName: string): boolean {
  const reloadAnim = `reload_${weaponName}`;
  const state = globalState.get(characterId);
  return state?.currentAnimation === reloadAnim;
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
