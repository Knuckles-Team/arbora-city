// GAME-NPC-FLEE-R002

/**
 * Calculate flee path away from threat.
 * GAME-NPC-FLEE-R002
 */

import type { Vec3, TilePos } from '../base-types.js';

export interface FleePath {
  origin: TilePos;
  destination: TilePos;
  waypoints: TilePos[];
  estimatedTimeMs: number;
  valid: boolean;
}

/**
 * Calculate a path away from the threat.
 * GAME-NPC-FLEE-R002
 */
export function calculateFleePath(
  npcPos: TilePos,
  threatPos: TilePos,
  pathLength: number = 8
): FleePath {
  // Calculate direction away from threat
  const dx = npcPos.x - threatPos.x;
  const dy = npcPos.y - threatPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist === 0) {
    // Random direction if same position
    return generateRandomFleePath(npcPos, pathLength);
  }

  const dirX = dx / dist;
  const dirY = dy / dist;

  // Generate waypoints going away from threat
  const waypoints: TilePos[] = [];
  for (let i = 1; i <= pathLength; i++) {
    const waypoint = {
      x: Math.round(npcPos.x + dirX * i),
      y: Math.round(npcPos.y + dirY * i),
    };
    waypoints.push(waypoint);
  }

  return {
    origin: { ...npcPos },
    destination: waypoints[waypoints.length - 1],
    waypoints,
    estimatedTimeMs: pathLength * 200,
    valid: waypoints.length > 0,
  };
}

/**
 * Generate a random flee path when cannot determine direction.
 * GAME-NPC-FLEE-R002
 */
export function generateRandomFleePath(
  npcPos: TilePos,
  pathLength: number = 8
): FleePath {
  const waypoints: TilePos[] = [];

  for (let i = 0; i < pathLength; i++) {
    const angle = Math.random() * Math.PI * 2;
    const step = Math.floor(Math.random() * 3) + 1;
    const waypoint = {
      x: npcPos.x + Math.round(Math.cos(angle) * step),
      y: npcPos.y + Math.round(Math.sin(angle) * step),
    };
    waypoints.push(waypoint);
  }

  return {
    origin: { ...npcPos },
    destination: waypoints[waypoints.length - 1],
    waypoints,
    estimatedTimeMs: pathLength * 200,
    valid: waypoints.length > 0,
  };
}

/**
 * Validate a path against obstacles.
 * GAME-NPC-FLEE-R002
 */
export function validatePath(
  path: FleePath,
  obstacles: TilePos[]
): FleePath {
  const validWaypoints = path.waypoints.filter(wp => {
    return !obstacles.some(o => o.x === wp.x && o.y === wp.y);
  });

  return {
    ...path,
    waypoints: validWaypoints,
    destination: validWaypoints.length > 0 ? validWaypoints[validWaypoints.length - 1] : path.destination,
    valid: validWaypoints.length > 0,
  };
}
