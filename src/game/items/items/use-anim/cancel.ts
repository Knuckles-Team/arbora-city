// GAME-ITEMS-USE-ANIM-R003 — Cancel an item use animation
// spec: GAME-ITEMS-USE-ANIM-R003

import { type UseAnimation } from '../types.js';
import { type AnimationState } from './trigger.js';

export interface CancelResult {
  cancelled: boolean;
  reason: string;
  animation: UseAnimation | null;
  progress: number;
}

/**
 * Cancel a running use animation.
 * Returns the cancel result with reason.
 */
export function cancelAnimation(state: AnimationState): CancelResult {
  if (!state.playing || !state.animation) {
    return {
      cancelled: false,
      reason: 'No animation is currently playing',
      animation: state.animation,
      progress: 0,
    };
  }

  if (!state.animation.canCancel) {
    return {
      cancelled: false,
      reason: 'Animation cannot be cancelled at this time',
      animation: state.animation,
      progress: getProgress(state),
    };
  }

  const cancelThreshold = state.animation.cancelableAt * state.animation.duration;
  if (state.elapsed < cancelThreshold) {
    return {
      cancelled: false,
      reason: `Animation is not yet cancelable (progress: ${getProgress(state).toFixed(2)})`,
      animation: state.animation,
      progress: getProgress(state),
    };
  }

  // Animation can be cancelled
  return {
    cancelled: true,
    reason: 'Animation cancelled by player',
    animation: state.animation,
    progress: getProgress(state),
  };
}

function getProgress(state: AnimationState): number {
  if (!state.animation || state.animation.duration <= 0) return 0;
  return Math.min(state.elapsed / state.animation.duration, 1);
}

/**
 * Force-cancel an animation regardless of restrictions.
 */
export function forceCancel(state: AnimationState): CancelResult {
  return {
    cancelled: true,
    reason: 'Force cancelled',
    animation: state.animation,
    progress: getProgress(state),
  };
}

/**
 * Check if the animation has completed (either naturally or cancelled).
 */
export function isFinished(state: AnimationState): boolean {
  return !state.playing || state.completed;
}
