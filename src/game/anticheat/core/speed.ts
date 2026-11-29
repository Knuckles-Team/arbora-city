// spec: GAME-ANTICHEAT-CORE-R002
// Speed check — verifies player movement speed is within valid range.

import type { MovementRecord, SpeedResult, PlayerPosition } from './types.js';

/** Maximum allowed movement speed (units per second) */
export const MAX_MOVEMENT_SPEED = 20;
/** Minimum allowed movement speed to ignore zero-movement noise */
export const MIN_MOVEMENT_SPEED = 0.01;
/** Tolerance factor for floating-point comparisons */
export const SPEED_TOLERANCE = 0.05;

/**
 * Calculates the distance between two positions.
 */
export function distance(a: PlayerPosition, b: PlayerPosition): number {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const dz = b.z - a.z;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/**
 * Checks if a movement record has a valid speed.
 * Returns a result indicating whether the player is speeding.
 */
export function checkSpeed(records: MovementRecord[]): SpeedResult {
  // Use the last two records to compute speed from distance/time delta
  if (records.length < 2) {
    return {
      isSpeeding: false,
      measuredSpeed: 0,
      maxSpeed: MAX_MOVEMENT_SPEED,
    };
  }

  const latest = records[records.length - 1];
  const previous = records[records.length - 2];

  const distanceValue = distance(previous.to, latest.to);
  const timeDiffMs = latest.timestamp - previous.timestamp;
  const timeDiffSeconds = timeDiffMs / 1000;

  // If timestamps are the same or very close, skip speed check
  if (timeDiffSeconds <= 0) {
    return {
      isSpeeding: false,
      measuredSpeed: 0,
      maxSpeed: MAX_MOVEMENT_SPEED,
    };
  }

  const speed = distanceValue / timeDiffSeconds;

  return {
    isSpeeding: speed > MAX_MOVEMENT_SPEED,
    measuredSpeed: Math.round(speed * 100) / 100,
    maxSpeed: MAX_MOVEMENT_SPEED,
  };
}

/**
 * Validates that a position is within the game world bounds.
 */
export function isValidPosition(pos: PlayerPosition): boolean {
  const WORLD_SIZE = 20000; // Game world is roughly 20000x20000 units
  return (
    Math.abs(pos.x) <= WORLD_SIZE &&
    Math.abs(pos.y) <= WORLD_SIZE &&
    Math.abs(pos.z) >= 0 &&
    Math.abs(pos.z) <= WORLD_SIZE
  );
}
