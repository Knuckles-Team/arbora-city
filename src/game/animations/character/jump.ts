// GAME-ANIMATIONS-CHARACTER-R003 — Play jump animation when the character jumps

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/**
 * Play jump animation.
 * Triggers the jump animation when the character leaves the ground.
 * @param characterId — the character identifier
 * @returns true if jump animation played
 */
export function playJump(characterId: string): boolean {
  playAnimation(characterId, 'jump');
  setAnimationState(characterId, 'jump', AnimationState.Playing);
  return true;
}

/**
 * Check if the character is currently in the air (jumping).
 * @param characterId — the character identifier
 * @returns true if jumping
 */
export function isJumping(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'jump';
}

/**
 * Cancel the jump animation (e.g., mid-air correction).
 * @param characterId — the character identifier
 */
export function cancelJump(characterId: string): void {
  setAnimationState(characterId, null, AnimationState.Stopped);
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
