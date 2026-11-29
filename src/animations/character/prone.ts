// GAME-ANIMATIONS-CHARACTER-R006 — Play prone animation when the character goes prone

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play prone (lying down) animation.
 * Triggers the prone animation when the character goes to the ground.
 * @param characterId — the character identifier
 * @returns true if prone animation played
 */
export function playProne(characterId: string): boolean {
  playAnimation(characterId, 'prone');
  setAnimationState(characterId, 'prone', AnimationState.Playing);
  return true;
}

/**
 * Play getting up from prone position.
 * @param characterId — the character identifier
 * @returns true if stand animation played
 */
export function playStandProne(characterId: string): boolean {
  playAnimation(characterId, 'stand');
  setAnimationState(characterId, 'stand', AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently prone.
 * @param characterId — the character identifier
 * @returns true if prone
 */
export function isProne(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'prone';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
