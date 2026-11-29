// GAME-NPC-VISIBILITY-R001

/**
 * NPC draw distance management.
 * GAME-NPC-VISIBILITY-R001
 */

import type { NpcId, VisibilityRange, Vec3 } from '../base-types.js';

export interface NpcVisibilityConfig {
  drawDistance: number;          // tiles before NPC starts being drawn
  lodNear: number;               // distance for high-detail LOD
  lodMid: number;                // distance for mid-detail LOD
  lodFar: number;                // distance for low-detail LOD
  maxVisibleNpcs: number;        // performance cap
}

export interface NpcVisibilityState {
  npcId: NpcId;
  distanceFromCamera: number;
  shouldDraw: boolean;
  lodLevel: 'high' | 'mid' | 'low' | 'off';
  lastUpdated: number;
}

const defaultConfig: NpcVisibilityConfig = {
  drawDistance: 30,
  lodNear: 10,
  lodMid: 20,
  lodFar: 30,
  maxVisibleNpcs: 100,
};

const stateCache = new Map<NpcId, NpcVisibilityState>();

export function setDrawDistance(npcId: NpcId, distance: number): void {
  const entry = stateCache.get(npcId);
  if (entry) {
    entry.distanceFromCamera = distance;
    entry.shouldDraw = distance <= defaultConfig.drawDistance;
    entry.lodLevel = computeLodLevel(distance);
    entry.lastUpdated = Date.now();
  }
}

export function computeLodLevel(distance: number): 'high' | 'mid' | 'low' | 'off' {
  if (distance <= defaultConfig.lodNear) return 'high';
  if (distance <= defaultConfig.lodMid) return 'mid';
  if (distance <= defaultConfig.lodFar) return 'low';
  return 'off';
}

export function isVisible(npcId: NpcId, fromPos: Vec3): boolean {
  const entry = stateCache.get(npcId);
  if (!entry) return false;

  const dx = entry.distanceFromCamera >= 0 ? entry.distanceFromCamera : 0;
  return dx <= defaultConfig.drawDistance;
}

export function getVisibilityState(npcId: NpcId): NpcVisibilityState | undefined {
  return stateCache.get(npcId);
}

export function cacheVisibility(npcId: NpcId, pos: Vec3, cameraPos: Vec3): void {
  const dx = pos.x - cameraPos.x;
  const dy = pos.y - cameraPos.y;
  const dz = pos.z !== undefined ? pos.z - cameraPos.z : 0;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  stateCache.set(npcId, {
    npcId,
    distanceFromCamera: distance,
    shouldDraw: distance <= defaultConfig.drawDistance,
    lodLevel: computeLodLevel(distance),
    lastUpdated: Date.now(),
  });
}

export function clearCache(): void {
  stateCache.clear();
}

export function configureVisibility(config: Partial<NpcVisibilityConfig>): void {
  Object.assign(defaultConfig, config);
}
