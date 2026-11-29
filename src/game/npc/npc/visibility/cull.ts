// GAME-NPC-VISIBILITY-R003

/**
 * Occlusion culling for NPCs.
 * GAME-NPC-VISIBILITY-R003
 */

import type { NpcId, Vec3 } from '../base-types.js';

export interface Obstacle {
  position: Vec3;
  radius: number;
  height: number;
}

export interface OcclusionResult {
  npcId: NpcId;
  visible: boolean;
  blockedBy: Obstacle | null;
  occlusionRatio: number; // 0-1, how much is hidden
}

/**
 * Simple occlusion test using a set of obstacles.
 * GAME-NPC-VISIBILITY-R003
 */
export function checkOcclusion(
  npcPos: Vec3,
  cameraPos: Vec3,
  obstacles: Obstacle[]
): OcclusionResult {
  let closestObstacle: Obstacle | null = null;
  let closestDist = Infinity;

  for (const obstacle of obstacles) {
    if (isBetween(npcPos, cameraPos, obstacle.position)) {
      const dist = distance(cameraPos, obstacle.position);
      if (dist < closestDist && isOccluded(cameraPos, npcPos, obstacle)) {
        closestDist = dist;
        closestObstacle = obstacle;
      }
    }
  }

  return {
    npcId: 'computed',
    visible: closestObstacle === null,
    blockedBy: closestObstacle,
    occlusionRatio: closestObstacle ? 1 - (closestDist / distance(cameraPos, npcPos)) : 0,
  };
}

/**
 * Cull a list of NPCs based on occlusion.
 * GAME-NPC-VISIBILITY-R003
 */
export function cullNpcs(
  npcPositions: { id: NpcId; pos: Vec3 }[],
  cameraPos: Vec3,
  obstacles: Obstacle[]
): NpcId[] {
  const visible = new Set<NpcId>();

  for (const npc of npcPositions) {
    const result = checkOcclusion(npc.pos, cameraPos, obstacles);
    if (result.visible) {
      visible.add(npc.id);
    }
  }

  return Array.from(visible);
}

function isBetween(a: Vec3, b: Vec3, c: Vec3): boolean {
  const dotAB = dotProduct(b, a);
  const dotCB = dotProduct(b, c);
  return dotAB > 0 && dotCB < 0 && Math.abs(dotAB + dotCB) < 0.001;
}

function dotProduct(a: Vec3, b: Vec3): number {
  return a.x * b.x + a.y * b.y + a.z * b.z;
}

function distance(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z !== undefined && b.z !== undefined ? a.z - b.z : 0;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

function isOccluded(from: Vec3, to: Vec3, obstacle: Obstacle): boolean {
  const toObstacleX = obstacle.position.x - from.x;
  const toObstacleY = obstacle.position.y - from.y;
  const toNpcX = to.x - from.x;
  const toNpcY = to.y - from.y;

  const projT = clamp((toObstacleX * toNpcX + toObstacleY * toNpcY) / (toNpcX * toNpcX + toNpcY * toNpcY), 0, 1);

  const closestX = from.x + toNpcX * projT;
  const closestY = from.y + toNpcY * projT;

  const distSq = (obstacle.position.x - closestX) ** 2 + (obstacle.position.y - closestY) ** 2;

  return distSq <= obstacle.radius * obstacle.radius;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}
