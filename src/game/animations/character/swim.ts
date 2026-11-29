// GAME-ANIMATIONS-CHARACTER-R005 — Play swim animation when the character is in water

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play swim animation.
 * Triggers the swimming animation when the character enters water.
 * @param characterId — the character identifier
 * @returns true if swim animation played
 */
export function playSwim(characterId: string): boolean {
  playAnimation(characterId, 'swim');
  setAnimationState(characterId, 'swim', AnimationState.Playing);
  return true;
}

/**
 * Play treading water animation.
 * @param characterId — the character identifier
 * @returns true if treading animation played
 */
export function playTreading(characterId: string): boolean {
  playAnimation(characterId, 'treading');
  setAnimationState(characterId, 'treading', AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently swimming.
 * @param characterId — the character identifier
 * @returns true if swimming
 */
export function isSwimming(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'swim' || state?.currentAnimation === 'treading';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
