// Allow the player to walk up or down stairs
// GAME-BUILDINGS-STAIRS-R003

import { type Staircase, type Vector3 } from '../types';

export interface StairResult {
  success: boolean;
  fromFloor: number;
  toFloor: number;
  position: Vector3;
}

/**
 * Navigate stairs.
 * The game allows the player to walk up or down stairs.
 */
export function navigateStairs(
  staircase: Staircase,
  direction: 'up' | 'down',
  playerPosition: Vector3,
): StairResult {
  if (!staircase.active) {
    return { success: false, fromFloor: playerPosition.y, toFloor: playerPosition.y, position: playerPosition };
  }

  const directionMatch = direction === staircase.direction;
  if (!directionMatch) {
    // Opposite direction - still allow if both floors connect
    return navigateOppositeDirection(staircase, direction, playerPosition);
  }

  // Travelling with the staircase's own direction ends at its top floor.
  const targetFloor = staircase.toFloor;

  return {
    success: true,
    fromFloor: playerPosition.y,
    toFloor: targetFloor,
    position: { ...playerPosition, y: targetFloor * 3 },
  };
}

function navigateOppositeDirection(
  staircase: Staircase,
  _direction: 'up' | 'down',
  playerPosition: Vector3,
): StairResult {
  // Travelling against the staircase's own direction ends where it begins.
  const targetFloor = staircase.fromFloor;

  return {
    success: true,
    fromFloor: playerPosition.y,
    toFloor: targetFloor,
    position: { ...playerPosition, y: targetFloor * 3 },
  };
}
