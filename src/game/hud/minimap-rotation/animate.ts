// Animate the map rotation smoothly
// GAME-HUD-MINIMAP-ROTATION-R003

import { type MinimapState } from '../types';

export interface RotationAnimation {
  from: number;
  to: number;
  duration: number;
  startTime: number;
  active: boolean;
}

/**
 * Animate map rotation smoothly.
 * The game animates the map rotation smoothly.
 */
export function animateMapRotation(
  state: MinimapState,
  targetRotation: number,
  duration: number = 300,
): { newState: MinimapState; animation: RotationAnimation } {
  const currentRotation = state.northUp ? 0 : state.rotation;
  let delta = targetRotation - currentRotation;

  // Normalize to shortest path
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;

  const animation: RotationAnimation = {
    from: currentRotation,
    to: currentRotation + delta,
    duration,
    startTime: performance.now ? performance.now() : Date.now(),
    active: true,
  };

  return {
    newState: {
      ...state,
      rotation: targetRotation,
    },
    animation,
  };
}

/**
 * Update rotation animation progress.
 */
export function updateRotationAnimation(
  animation: RotationAnimation,
  currentTime: number,
): { progress: number; active: boolean; currentRotation: number } {
  if (!animation.active) {
    return { progress: 1, active: false, currentRotation: animation.to };
  }

  const elapsed = currentTime - animation.startTime;
  const rawProgress = Math.min(1, elapsed / animation.duration);

  // Ease out cubic
  const easedProgress = 1 - Math.pow(1 - rawProgress, 3);
  const currentRotation = animation.from + (animation.to - animation.from) * easedProgress;

  const active = rawProgress < 1;

  if (!active) {
    animation.active = false;
  }

  return { progress: rawProgress, active, currentRotation };
}

/**
 * Cancel a rotation animation.
 */
export function cancelRotationAnimation(
  animation: RotationAnimation,
  targetRotation: number,
): MinimapState {
  animation.active = false;
  return { rotation: targetRotation } as MinimapState;
}
