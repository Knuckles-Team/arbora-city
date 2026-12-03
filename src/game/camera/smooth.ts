// CITY-AVATAR-R017 — Smooth camera rotation

/** Internal smooth rotation state. */
interface SmoothState {
  currentYaw: number; // radians
  currentPitch: number; // radians
  targetYaw: number;
  targetPitch: number;
  smoothingFactor: number;
  onChange: ((yaw: number, pitch: number) => void) | null;
}

const state: SmoothState = {
  currentYaw: 0,
  currentPitch: 0,
  targetYaw: 0,
  targetPitch: 0,
  smoothingFactor: 8, // multiplier for lerp speed
  onChange: null,
};

/** Set the raw camera rotation target (in radians). */
export function setRotationTarget(yaw: number, pitch: number): void {
  state.targetYaw = yaw;
  state.targetPitch = Math.max(-Math.PI / 2 + 0.01, Math.min(Math.PI / 2 - 0.01, pitch));
}

/**
 * Smoothly interpolate current rotation toward target.
 * Call from the render loop each frame.
 */
export function updateSmoothRotation(deltaSeconds: number): [number, number] {
  const step = Math.min(1, deltaSeconds * state.smoothingFactor);
  state.currentYaw += (state.targetYaw - state.currentYaw) * step;
  state.currentPitch += (state.targetPitch - state.currentPitch) * step;

  if (step >= 1) {
    state.currentYaw = state.targetYaw;
    state.currentPitch = state.targetPitch;
  }

  state.onChange?.(state.currentYaw, state.currentPitch);
  return [state.currentYaw, state.currentPitch];
}

/** Get the current smoothed rotation. */
export function getSmoothRotation(): [number, number] {
  return [state.currentYaw, state.currentPitch];
}

/** Register a callback fired each time rotation updates. */
export function onSmoothRotationChange(callback: (yaw: number, pitch: number) => void): void {
  state.onChange = callback;
}
