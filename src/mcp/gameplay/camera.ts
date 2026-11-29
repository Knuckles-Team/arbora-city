// spec: GAME-MCP-GAMEPLAY-R003
// Camera control tool — exposes camera angle and view mode changes via MCP.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { PlayerState, CameraParams, PlayerPosition } from './types.js';

/** Default camera distance */
const DEFAULT_DISTANCE = 3.0;
/** FOV range */
const MIN_FOV = 30;
const MAX_FOV = 120;
const DEFAULT_FOV = 90;

/**
 * Updates the camera angle (pitch and yaw) and optionally distance.
 * Clamps pitch to valid range and returns the new view state.
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function setCameraAngle(
  state: PlayerState,
  params: JsonValue,
): { state: PlayerState; position: PlayerPosition } | JsonRpcResponse {
  if (typeof params !== 'object' || params === null) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Invalid camera parameters: expected object' },
      id: 'camera',
    };
  }

  const camParams = params as CameraParams;

  // Update yaw if provided
  if (typeof camParams.yaw === 'number') {
    state.position.yaw = camParams.yaw;
  }

  // Update pitch if provided, clamped to valid range
  if (typeof camParams.pitch === 'number') {
    state.position.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, camParams.pitch));
  }

  return {
    state,
    position: { ...state.position },
  };
}

/**
 * Changes the camera view mode (first-person or third-person).
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function setViewMode(
  state: PlayerState,
  mode: 'fps' | 'tps',
): { state: PlayerState; mode: string } | JsonRpcResponse {
  if (mode !== 'fps' && mode !== 'tps') {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: `Invalid view mode: ${mode}. Must be 'fps' or 'tps'` },
      id: 'viewMode',
    };
  }

  return {
    state,
    mode,
  };
}

/**
 * Sets the camera distance from the player.
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function setCameraDistance(
  state: PlayerState,
  distance: number,
): { state: PlayerState; distance: number } | JsonRpcResponse {
  if (typeof distance !== 'number' || distance <= 0) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Camera distance must be a positive number' },
      id: 'distance',
    };
  }

  return {
    state,
    distance,
  };
}

/**
 * Resets the camera to default position and angles.
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function resetCamera(state: PlayerState): { state: PlayerState } {
  state.position.yaw = 0;
  state.position.pitch = 0;
  return { state };
}

/**
 * Pans the camera by a given delta (yaw, pitch) without changing mode.
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function panCamera(
  state: PlayerState,
  yawDelta: number,
  pitchDelta: number,
): { state: PlayerState; position: PlayerPosition } | JsonRpcResponse {
  state.position.yaw += yawDelta;
  state.position.pitch = Math.max(
    -Math.PI / 2,
    Math.min(Math.PI / 2, state.position.pitch + pitchDelta),
  );

  return { state, position: { ...state.position } };
}

/**
 * Gets the current camera FOV (field of view).
 * <GAME-MCP-GAMEPLAY-R003>
 */
export function getCameraFOV(params: { mode?: string }): number {
  return DEFAULT_FOV;
}
