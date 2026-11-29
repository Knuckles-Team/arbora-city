// GAME-NPC-FLEE-R003

/**
 * Select a safe destination for the fleeing NPC.
 * GAME-NPC-FLEE-R003
 */

import type { TilePos } from '../base-types.js';
import { calculateFleePath, validatePath } from './path.js';

export interface SafeDestination {
  tile: TilePos;
  distanceFromThreat: number;
  path: ReturnType<typeof calculateFleePath>;
}

const obstaclePositions: TilePos[] = [];

/**
 * Select a safe destination for the fleeing NPC.
 * GAME-NPC-FLEE-R003
 */
export function selectSafeDestination(
  npcPos: TilePos,
  threatPos: TilePos,
  maxAttempts: number = 5
): SafeDestination | null {
  for (let i = 0; i < maxAttempts; i++) {
    const path = calculateFleePath(npcPos, threatPos);
    const validated = validatePath(path, obstaclePositions);

    if (validated.valid && validated.destination) {
      const dx = validated.destination.x - threatPos.x;
      const dy = validated.destination.y - threatPos.y;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist > 5) {
        return {
          tile: validated.destination,
          distanceFromThreat: dist,
          path: validated,
        };
      }
    }
  }

  return null;
}

/**
 * Add obstacles to the world.
 * GAME-NPC-FLEE-R003
 */
export function addObstacle(pos: TilePos): void {
  obstaclePositions.push({ ...pos });
}

export function clearObstacles(): void {
  obstaclePositions.length = 0;
}

export function getObstacles(): ReadonlyArray<TilePos> {
  return [...obstaclePositions];
}
