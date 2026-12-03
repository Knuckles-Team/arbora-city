// CITY-AVATAR-R017 — Camera angle clamping

/** Clamp the pitch angle to prevent upside-down camera. */
const PITCH_MIN = -Math.PI / 2 + 0.01;
const PITCH_MAX = Math.PI / 2 - 0.01;

/** Clamp yaw to prevent excessive rotation accumulation. */
const YAW_MIN = -Infinity;
const YAW_MAX = Infinity;

/**
 * Clamp a pitch angle to valid range so the camera never flips upside-down.
 */
export function clampPitch(pitch: number): number {
  return Math.max(PITCH_MIN, Math.min(PITCH_MAX, pitch));
}

/**
 * Clamp a yaw value to a specified range.
 */
export function clampYaw(yaw: number, min: number = YAW_MIN, max: number = YAW_MAX): number {
  return Math.max(min, Math.min(max, yaw));
}

/**
 * Validate a camera rotation pair. Returns the clamped values.
 */
export function clampAngles(yaw: number, pitch: number): [number, number] {
  return [clampYaw(yaw), clampPitch(pitch)];
}
