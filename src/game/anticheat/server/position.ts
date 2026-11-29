// <GAME-ANTICHEAT-SERVER-R001>
// Position validation — validates player position on the server side.

import type {
  ServerPlayerState,
  PositionResult,
  AntiCheatServerConfig,
} from './types.js';
import { DEFAULT_SERVER_CONFIG } from './types.js';

/**
 * Validates a player's reported position against the expected server position.
 * Uses configurable drift tolerance.
 */
export function validatePosition(
  clientState: ServerPlayerState,
  serverState: ServerPlayerState,
  config: Partial<AntiCheatServerConfig> = {},
): PositionResult {
  const c = { ...DEFAULT_SERVER_CONFIG, ...config };

  const drift = positionDrift(clientState.position, serverState.position);

  return {
    valid: drift <= c.maxPositionDrift,
    drift: Math.round(drift * 100) / 100,
    maxDrift: c.maxPositionDrift,
  };
}

/**
 * Validates that a position is within the game world bounds.
 */
export function isPositionInBounds(
  pos: { x: number; y: number; z: number },
): boolean {
  const WORLD_SIZE = 20000;
  return (
    Math.abs(pos.x) <= WORLD_SIZE &&
    Math.abs(pos.y) <= WORLD_SIZE &&
    pos.z >= 0 &&
    Math.abs(pos.z) <= WORLD_SIZE
  );
}

/**
 * Checks if a player's velocity is within expected bounds.
 */
export function validateVelocity(
  clientState: ServerPlayerState,
  expectedMaxSpeed: number,
): boolean {
  const speed = magnitude(clientState.velocity);
  return speed <= expectedMaxSpeed;
}

/**
 * Checks if position changes are reasonable given elapsed time.
 */
export function validatePositionChange(
  prevState: ServerPlayerState,
  newState: ServerPlayerState,
  elapsedMs: number,
  maxSpeed: number,
): PositionResult {
  const drift = positionDrift(prevState.position, newState.position);
  const expectedMaxDrift = (maxSpeed * elapsedMs) / 1000;

  return {
    valid: drift <= expectedMaxDrift,
    drift: Math.round(drift * 100) / 100,
    maxDrift: expectedMaxDrift,
  };
}

/**
 * Computes Euclidean distance between two positions.
 */
export function positionDrift(
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Computes magnitude of a velocity vector.
 */
export function magnitude(v: { x: number; y: number; z: number }): number {
  return Math.sqrt(v.x * v.x + v.y * v.y + v.z * v.z);
}
