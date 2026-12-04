// CITY-NPC-R016.7

/**
 * Occlusion culling for NPCs.
 * CITY-NPC-R016.7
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
 * CITY-NPC-R016.7
 */
export function checkOcclusion(
  npcPos: Vec3,
  cameraPos: Vec3,
  obstacles: Obstacle[]
): OcclusionResult {
  let closestObstacle: Obstacle | null = null;
  let closestDist = Infinity;

  for (const obstacle of obstacles) {
    const dist = distance(cameraPos, obstacle.position);
    if (dist < closestDist && isOccluded(cameraPos, npcPos, obstacle)) {
      closestDist = dist;
      closestObstacle = obstacle;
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
 * CITY-NPC-R016.7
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

function distance(a: Vec3, b: Vec3): number {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  const dz = a.z !== undefined && b.z !== undefined ? a.z - b.z : 0;
  return Math.sqrt(dx * dx + dy * dy + dz * dz);
}

/** True when the obstacle lies between the viewpoint and the NPC and its footprint crosses the sight line. */
function isOccluded(from: Vec3, to: Vec3, obstacle: Obstacle): boolean {
  const toObstacleX = obstacle.position.x - from.x;
  const toObstacleY = obstacle.position.y - from.y;
  const toNpcX = to.x - from.x;
  const toNpcY = to.y - from.y;

  const lengthSq = toNpcX * toNpcX + toNpcY * toNpcY;
  if (lengthSq === 0) return false;

  // Position of the obstacle along the sight line: 0 at the viewpoint, 1 at the NPC.
  const projT = (toObstacleX * toNpcX + toObstacleY * toNpcY) / lengthSq;
  if (projT <= 0 || projT >= 1) return false;

  const closestX = from.x + toNpcX * projT;
  const closestY = from.y + toNpcY * projT;

  const distSq = (obstacle.position.x - closestX) * (obstacle.position.x - closestX) + (obstacle.position.y - closestY) * (obstacle.position.y - closestY);

  return distSq <= obstacle.radius * obstacle.radius;
}
