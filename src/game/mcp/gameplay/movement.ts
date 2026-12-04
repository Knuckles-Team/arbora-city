// spec: CITY-CONTROL-R004.3
// WASD movement tool — exposes player movement controls via MCP.

import type { JsonValue, JsonRpcResponse } from '../core/types.js';
import type { PlayerState, PlayerPosition, MovementParams } from './types.js';

import { dcos, dsin } from '../../../engine/arch/detmath'
/** Default movement speed in units per second */
const DEFAULT_SPEED = 5.0;
/** Maximum movement speed cap */
const MAX_SPEED = 20.0;

/**
 * Creates a new player position state.
 * <CITY-CONTROL-R004.3>
 */
export function createPlayerState(): PlayerState {
  return {
    position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 },
    health: 100,
    isCrouching: false,
    isJumping: false,
    isSprinting: false,
    currentWeapon: 'default',
    ammo: 30,
  };
}

/**
 * Processes WASD movement input and updates the player state.
 * Supports direction keys (w/a/s/d), combined diagonal movement, and camera-relative rotation.
 * <CITY-CONTROL-R004.3>
 */
export function processMovement(
  state: PlayerState,
  params: JsonValue,
): { state: PlayerState; newPosition: PlayerPosition } | JsonRpcResponse {
  if (typeof params !== 'object' || params === null) {
    return {
      jsonrpc: '2.0' as const,
      error: { code: -32602, message: 'Invalid movement parameters: expected object' },
      id: 'movement',
    };
  }

  const moveParams = params as MovementParams;
  const direction = moveParams.direction ?? 'w';
  const speed = Math.min(moveParams.speed ?? DEFAULT_SPEED, MAX_SPEED);
  const duration = moveParams.duration ?? 1;

  const pos = { ...state.position };
  const y = pos.yaw % (Math.PI * 2);

  // Process direction (WASD keys or directional strings)
  switch (direction) {
    case 'w':
    case 'forward':
      pos.x += dsin(y) * speed * duration;
      pos.z += dcos(y) * speed * duration;
      break;
    case 's':
    case 'backward':
      pos.x -= dsin(y) * speed * duration;
      pos.z -= dcos(y) * speed * duration;
      break;
    case 'a':
    case 'left':
      pos.x += dcos(y) * speed * duration;
      pos.z -= dsin(y) * speed * duration;
      break;
    case 'd':
    case 'right':
      pos.x -= dcos(y) * speed * duration;
      pos.z += dsin(y) * speed * duration;
      break;
    default:
      return {
        jsonrpc: '2.0' as const,
        error: { code: -32602, message: `Unknown direction: ${direction}` },
        id: 'movement',
      };
  }

  state.position = pos;

  return {
    jsonrpc: '2.0' as const,
    result: {
      success: true,
      previousPosition: { ...pos, x: pos.x - dsin(pos.yaw % (Math.PI * 2)) * speed * duration, z: pos.z - dcos(pos.yaw % (Math.PI * 2)) * speed * duration },
      currentPosition: pos,
      speed,
      duration,
    } as JsonValue,
    id: 'movement',
  };
}

/**
 * Updates player camera rotation (yaw and pitch) from input.
 * <CITY-CONTROL-R004.3>
 */
export function rotateCamera(
  state: PlayerState,
  yawDelta: number,
  pitchDelta: number,
): PlayerState {
  state.position.yaw = (state.position.yaw + yawDelta) % (Math.PI * 2);
  state.position.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, state.position.pitch + pitchDelta));
  return state;
}

/**
 * Calculates the movement delta for a given direction and duration.
 * <CITY-CONTROL-R004.3>
 */
export function calculateMovementDelta(
  direction: string,
  speed: number,
  duration: number,
  yaw: number,
): { x: number; z: number } {
  const moveSpeed = Math.min(speed, MAX_SPEED);
  switch (direction) {
    case 'w':
    case 'forward':
      return {
        x: dsin(yaw % (Math.PI * 2)) * moveSpeed * duration,
        z: dcos(yaw % (Math.PI * 2)) * moveSpeed * duration,
      };
    case 's':
    case 'backward':
      return {
        x: -dsin(yaw % (Math.PI * 2)) * moveSpeed * duration,
        z: -dcos(yaw % (Math.PI * 2)) * moveSpeed * duration,
      };
    case 'a':
    case 'left':
      return {
        x: dcos(yaw % (Math.PI * 2)) * moveSpeed * duration,
        z: -dsin(yaw % (Math.PI * 2)) * moveSpeed * duration,
      };
    case 'd':
    case 'right':
      return {
        x: -dcos(yaw % (Math.PI * 2)) * moveSpeed * duration,
        z: dsin(yaw % (Math.PI * 2)) * moveSpeed * duration,
      };
    default:
      return { x: 0, z: 0 };
  }
}
