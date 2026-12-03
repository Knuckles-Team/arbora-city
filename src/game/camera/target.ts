// CITY-AVATAR-R010.3 — Camera target tracking

import type { Vector3 } from '../types/physics.js';

/** Internal camera target state. */
interface TargetState {
  target: Vector3;
  distance: number; // distance behind target for third-person
  onChange: ((target: Vector3, distance: number) => void) | null;
}

const state: TargetState = {
  target: { x: 0, y: 0, z: 0 },
  distance: 5,
  onChange: null,
};

/** Set the object the camera should follow. */
export function setCameraTarget(position: Vector3, distance: number = 5): void {
  state.target = { ...position };
  state.distance = Math.max(1, distance);
  state.onChange?.(state.target, state.distance);
}

/** Get the current camera target and distance. */
export function getCameraTarget(): { target: Vector3; distance: number } {
  return { target: state.target, distance: state.distance };
}

/** Register a callback fired when the target changes. */
export function onCameraTargetChange(callback: (target: Vector3, distance: number) => void): void {
  state.onChange = callback;
}
