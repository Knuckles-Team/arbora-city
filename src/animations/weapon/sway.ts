// GAME-ANIMATIONS-WEAPON-R001 — Animate weapon idle sway based on breathing and movement

import { getAnimationState } from '../core/index.js';

/**
 * Calculate weapon idle sway offset.
 * Sway amplitude depends on breathing (static sway) and movement velocity.
 * @param characterId — the character identifier
 * @param time — current elapsed time in seconds
 * @returns { x, y } sway offset values
 */
export function calculateSway(
  characterId: string,
  time: number,
): { x: number; y: number } {
  const state = getAnimationState(characterId);
  const isMoving = state?.currentAnimation === 'walk'
    || state?.currentAnimation === 'run'
    || state?.currentAnimation === 'swim';

  // Breathing sway: slow sine oscillation
  const breathFreq = 0.3;
  const breathAmp = isMoving ? 0.02 : 0.05;
  const breathX = Math.sin(time * breathFreq) * breathAmp;
  const breathY = Math.sin(time * breathFreq * 1.3) * breathAmp * 0.5;

  // Movement sway: faster, more pronounced
  const moveFreq = isMoving ? 2.0 : 0;
  const moveAmp = isMoving ? 0.04 : 0;
  const moveX = Math.sin(time * moveFreq) * moveAmp;
  const moveY = Math.cos(time * moveFreq * 0.7) * moveAmp * 0.3;

  return {
    x: breathX + moveX,
    y: breathY + moveY,
  };
}

/**
 * Get sway parameters for a character.
 * @param characterId — the character identifier
 * @returns sway parameters object
 */
export function getSwayParams(characterId: string): {
  breathFreq: number;
  breathAmp: number;
  moveFreq: number;
  moveAmp: number;
} {
  const state = getAnimationState(characterId);
  const isMoving = state?.currentAnimation === 'walk'
    || state?.currentAnimation === 'run'
    || state?.currentAnimation === 'swim';

  return {
    breathFreq: 0.3,
    breathAmp: isMoving ? 0.02 : 0.05,
    moveFreq: isMoving ? 2.0 : 0,
    moveAmp: isMoving ? 0.04 : 0,
  };
}
