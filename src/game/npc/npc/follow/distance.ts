// CITY-NPC-R010.2

/**
 * Set the follow distance for an NPC.
 * CITY-NPC-R010.2
 */

import type { NpcId, Vec3 } from '../base-types.js';

export interface FollowDistanceConfig {
  npcId: NpcId;
  distance: number;
  minDistance: number;
  maxDistance: number;
}

const followDistances = new Map<NpcId, number>();
const defaultDistance = 3;
const minDistance = 1;
const maxDistance = 15;

/**
 * Set the follow distance for an NPC.
 * CITY-NPC-R010.2
 */
export function setFollowDistance(npcId: NpcId, distance: number): void {
  const clamped = Math.max(minDistance, Math.min(maxDistance, distance));
  followDistances.set(npcId, clamped);
}

export function getFollowDistance(npcId: NpcId): number {
  return followDistances.get(npcId) ?? defaultDistance;
}

export function isWithinDistance(
  npcId: NpcId,
  npcPos: Vec3,
  targetPos: Vec3
): boolean {
  const dist = getFollowDistance(npcId);
  const actualDist = Math.sqrt(
    (npcPos.x - targetPos.x) * (npcPos.x - targetPos.x) + (npcPos.y - targetPos.y) * (npcPos.y - targetPos.y)
  );
  return actualDist <= dist;
}

export function calculateDistanceDelta(
  npcId: NpcId,
  npcPos: Vec3,
  targetPos: Vec3
): number {
  const desired = getFollowDistance(npcId);
  const actual = Math.sqrt(
    (npcPos.x - targetPos.x) * (npcPos.x - targetPos.x) + (npcPos.y - targetPos.y) * (npcPos.y - targetPos.y)
  );
  return desired - actual;
}

export function resetDistance(npcId: NpcId): void {
  followDistances.delete(npcId);
}

export function clearAllDistances(): void {
  followDistances.clear();
}
