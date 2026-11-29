// GAME-ANIMATIONS-CHARACTER-R007 — Play aim animation when the character aims a weapon

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play aim animation.
 * Triggers the aiming pose animation when the character raises a weapon.
 * @param characterId — the character identifier
 * @returns true if aim animation played
 */
export function playAim(characterId: string): boolean {
  playAnimation(characterId, 'aim');
  setAnimationState(characterId, 'aim', AnimationState.Playing);
  return true;
}

/**
 * Play hip fire animation (weapon lowered, not aimed down sights).
 * @param characterId — the character identifier
 * @returns true if hip fire animation played
 */
export function playHipFire(characterId: string): boolean {
  playAnimation(characterId, 'hipfire');
  setAnimationState(characterId, 'hipfire', AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently aiming.
 * @param characterId — the character identifier
 * @returns true if aiming
 */
export function isAiming(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'aim';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
