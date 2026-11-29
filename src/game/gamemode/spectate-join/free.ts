// GAME-GAMEMODE-SPECTATE-JOIN-R004 — Free camera mode for spectators

import { type WorldPosition } from '../../types/mode';

export interface FreeCameraState {
  position: WorldPosition;
  pitch: number;
  yaw: number;
  active: boolean;
}

let freeCameraState: FreeCameraState = {
  position: { x: 0, y: 50, z: 0 },
  pitch: 0.5,
  yaw: 0,
  active: false,
};

/**
 * Enable free camera mode.
 * GAME-GAMEMODE-SPECTATE-JOIN-R004
 */
export function enableFreeCamera(): void {
  freeCameraState.active = true;
}

/**
 * Disable free camera mode.
 */
export function disableFreeCamera(): void {
  freeCameraState.active = false;
}

/**
 * Move free camera by delta.
 */
export function moveFreeCamera(dx: number, dy: number, dz: number): void {
  freeCameraState.position.x += dx;
  freeCameraState.position.y += dy;
  freeCameraState.position.z += dz;
}

/**
 * Rotate free camera.
 */
export function rotateFreeCamera(pitchDelta: number, yawDelta: number): void {
  freeCameraState.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, freeCameraState.pitch + pitchDelta));
  freeCameraState.yaw += yawDelta;
}

/**
 * Get free camera state.
 */
export function getFreeCameraState(): FreeCameraState {
  return { ...freeCameraState };
}

/**
 * Check if free camera is active.
 */
export function isFreeCameraActive(): boolean {
  return freeCameraState.active;
}

/**
 * Reset free camera.
 */
export function resetFreeCamera(): void {
  freeCameraState = { position: { x: 0, y: 50, z: 0 }, pitch: 0.5, yaw: 0, active: false };
}
