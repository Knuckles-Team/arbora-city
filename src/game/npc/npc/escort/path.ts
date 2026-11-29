// GAME-NPC-ESCORT-R003

/**
 * Pathfinding for escort routes.
 * GAME-NPC-ESCORT-R003
 */

import type { TilePos } from '../base-types.js';

export interface EscortPath {
  start: TilePos;
  end: TilePos;
  waypoints: TilePos[];
  length: number;
  valid: boolean;
}

/**
 * Pathfind an escort route for the NPC.
 * GAME-NPC-ESCORT-R003
 */
export function findEscortPath(
  start: TilePos,
  end: TilePos,
  obstacles: TilePos[] = []
): EscortPath {
  const waypoints: TilePos[] = [];

  let cx = start.x;
  let cy = start.y;

  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const steps = Math.max(Math.abs(dx), Math.abs(dy));

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const nx = Math.round(start.x + dx * t);
    const ny = Math.round(start.y + dy * t);

    if (!isBlocked(nx, ny, obstacles)) {
      waypoints.push({ x: nx, y: ny });
    }
  }

  return {
    start,
    end,
    waypoints,
    length: steps,
    valid: waypoints.length > 0,
  };
}

/**
 * Generate a path that follows a leader with offset.
 * GAME-NPC-ESCORT-R003
 */
export function generateEscortFollowPath(
  leaderPos: TilePos,
  followerOffset: TilePos,
  steps: TilePos[]
): TilePos[] {
  return steps.map(step => ({
    x: step.x + followerOffset.x,
    y: step.y + followerOffset.y,
  }));
}

function isBlocked(x: number, y: number, obstacles: TilePos[]): boolean {
  return obstacles.some(o => o.x === x && o.y === y);
}
