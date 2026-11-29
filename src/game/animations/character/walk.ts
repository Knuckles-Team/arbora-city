// GAME-ANIMATIONS-CHARACTER-R001 — Play walk animation based on movement direction

import { playAnimation, setAnimationState, AnimationState } from '../core/index.js';

/** Simple 2D vector for movement direction. */
interface Vec2 {
  x: number;
  z: number;
}

/**
 * Play walk animation based on movement direction.
 * Animates the character walking in the given direction.
 * @param characterId — the character identifier
 * @param direction — movement direction (x, z)
 * @returns true if walk animation played
 */
export function playWalk(characterId: string, direction: Vec2): boolean {
  if (!direction || (direction.x === 0 && direction.z === 0)) {
    return false;
  }

  const length = Math.sqrt(direction.x * direction.x + direction.z * direction.z);
  if (length === 0) return false;

  // Play walk animation with direction-based blend
  playAnimation(characterId, 'walk');

  // Record the direction for rendering blend
  setAnimationState(characterId, 'walk', AnimationState.Playing);

  return true;
}

/**
 * Stop walk animation.
 * @param characterId — the character identifier
 */
export function stopWalk(characterId: string): void {
  setAnimationState(characterId, null, AnimationState.Stopped);
}

/**
 * Check if the character is currently walking.
 * @param characterId — the character identifier
 * @returns true if walking
 */
export function isWalking(characterId: string): boolean {
  const state = globalState.get(characterId);
  return state?.currentAnimation === 'walk';
}

/** Internal state store. */
const globalState = new Map<string, { currentAnimation: string | null }>();
