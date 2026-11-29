// GAME-ITEMS-USE-ANIM-R002 — Trigger an item use animation
// spec: GAME-ITEMS-USE-ANIM-R002

import { type UseAnimation } from '../types.js';

export interface AnimationState {
  playing: boolean;
  animation: UseAnimation | null;
  elapsed: number; // seconds elapsed
  completed: boolean;
}

/**
 * Trigger (start) a use animation for an item.
 * Returns the initial animation state.
 */
export function triggerAnimation(
  itemAnimation: UseAnimation,
): AnimationState {
  return {
    playing: true,
    animation: itemAnimation,
    elapsed: 0,
    completed: false,
  };
}

/**
 * Advance the animation by a time delta.
 * Returns the updated animation state.
 */
export function tickAnimation(state: AnimationState, deltaTimeMs: number): AnimationState {
  if (!state.playing || !state.animation) {
    return state;
  }

  const deltaTimeSec = deltaTimeMs / 1000;
  const newElapsed = state.elapsed + deltaTimeSec;

  if (newElapsed >= state.animation.duration) {
    return {
      ...state,
      elapsed: state.animation.duration,
      playing: false,
      completed: true,
    };
  }

  return { ...state, elapsed: newElapsed };
}

/** Check if the animation is in its cancelable window. */
export function canCancel(state: AnimationState): boolean {
  if (!state.animation) return false;
  if (!state.animation.canCancel) return false;
  if (!state.playing) return false;

  const cancelThreshold = state.animation.cancelableAt * state.animation.duration;
  return state.elapsed >= cancelThreshold;
}

/** Get the progress fraction (0-1) of the animation. */
export function getProgress(state: AnimationState): number {
  if (!state.animation || state.animation.duration <= 0) return 0;
  return Math.min(state.elapsed / state.animation.duration, 1);
}
