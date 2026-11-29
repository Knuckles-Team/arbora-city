// GAME-CAMERA-R008 — View mode transitions (first-person ↔ third-person)

import { ViewMode } from '../../types/index.js';

/** Transition state between view modes. */
interface TransitionState {
  mode: ViewMode;
  transitioning: boolean;
  progress: number; // 0 = source, 1 = destination
  duration: number;
  elapsed: number;
}

const state: TransitionState = {
  mode: ViewMode.FirstPerson,
  transitioning: false,
  progress: 0,
  duration: 0.3, // seconds
  elapsed: 0,
};

/**
 * Set the current view mode (for immediate switching).
 */
export function setViewMode(mode: ViewMode): void {
  if (mode === state.mode) return;
  state.mode = mode;
  state.transitioning = false;
  state.progress = mode === ViewMode.ThirdPerson ? 1 : 0;
}

/**
 * Start a smooth transition between view modes.
 */
export function startTransition(from: ViewMode, to: ViewMode, durationSeconds: number = 0.3): void {
  state.mode = to;
  state.transitioning = true;
  state.duration = durationSeconds;
  state.elapsed = 0;
  state.progress = 0;
}

/**
 * Update the transition each frame. Call from the render loop.
 */
export function updateTransition(deltaSeconds: number): { mode: ViewMode; progress: number } {
  if (!state.transitioning) return { mode: state.mode, progress: state.progress };

  state.elapsed += deltaSeconds;
  state.progress = Math.min(1, state.elapsed / state.duration);
  if (state.progress >= 1) {
    state.transitioning = false;
    state.progress = 1;
  }

  return { mode: state.mode, progress: state.progress };
}

/** Get the current view mode. */
export function getViewMode(): ViewMode {
  return state.mode;
}

/** Check if a transition is in progress. */
export function isTransitioning(): boolean {
  return state.transitioning;
}
