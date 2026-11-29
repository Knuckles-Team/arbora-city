// GAME-NPC-NAME-TAG-R004

/**
 * Track NPC position for name tag placement.
 * GAME-NPC-NAME-TAG-R004
 */

import type { NpcId, Vec3 } from '../base-types.js';
import { renderNameTag } from './render.js';

const positionCache = new Map<NpcId, Vec3>();

/**
 * Track the NPC position for name tag placement.
 * GAME-NPC-NAME-TAG-R004
 */
export function trackPosition(npcId: NpcId, position: Vec3): void {
  positionCache.set(npcId, { ...position });
}

export function getPosition(npcId: NpcId): Vec3 | undefined {
  return positionCache.get(npcId);
}

export function removeTracking(npcId: NpcId): boolean {
  positionCache.delete(npcId);
  return true;
}

/**
 * Update name tag position based on NPC position.
 * GAME-NPC-NAME-TAG-R004
 */
export function syncPositionToNameTag(npcId: NpcId, name: string): void {
  const pos = positionCache.get(npcId);
  if (pos) {
    renderNameTag(npcId, name, { ...pos, z: pos.z + 2.5 });
  }
}

export function getAllTracked(): Map<NpcId, Vec3> {
  return new Map(positionCache);
}

export function clearTracked(): void {
  positionCache.clear();
}
