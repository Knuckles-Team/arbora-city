// GAME-NPC-VISIBILITY-R002

/**
 * LOD visibility toggling for NPCs.
 * GAME-NPC-VISIBILITY-R002
 */

import type { NpcId } from '../base-types.js';

export interface LodLevel {
  level: 'high' | 'mid' | 'low' | 'off';
  detailScale: number;
  drawDistance: number;
  skeletonBones: number;
}

export interface LodVisibilityConfig {
  levels: LodLevel[];
  defaultLevel: 'high' | 'mid' | 'low' | 'off';
  enableLodSystem: boolean;
}

const defaultConfig: LodVisibilityConfig = {
  levels: [
    { level: 'high', detailScale: 1.0, drawDistance: 10, skeletonBones: 76 },
    { level: 'mid', detailScale: 0.75, drawDistance: 20, skeletonBones: 40 },
    { level: 'low', detailScale: 0.5, drawDistance: 30, skeletonBones: 12 },
    { level: 'off', detailScale: 0, drawDistance: 0, skeletonBones: 0 },
  ],
  defaultLevel: 'high',
  enableLodSystem: true,
};

const lodState = new Map<NpcId, { level: LodLevel['level']; enabled: boolean }>();

/**
 * Toggle LOD visibility for an NPC based on distance.
 * GAME-NPC-VISIBILITY-R002
 */
export function toggleLodVisibility(npcId: NpcId, level: LodLevel['level']): void {
  if (!defaultConfig.enableLodSystem) return;
  const validLevels = ['high', 'mid', 'low', 'off'];
  if (!validLevels.includes(level)) {
    throw new Error(`Invalid LOD level: ${level}`);
  }
  lodState.set(npcId, { level, enabled: true });
}

export function setLodEnabled(npcId: NpcId, enabled: boolean): void {
  const current = lodState.get(npcId) || { level: defaultConfig.defaultLevel, enabled };
  lodState.set(npcId, { ...current, enabled });
}

export function getLodState(npcId: NpcId): { level: LodLevel['level']; enabled: boolean } | undefined {
  return lodState.get(npcId);
}

export function getLodLevelByDistance(distance: number): LodLevel {
  for (const level of defaultConfig.levels) {
    if (distance <= level.drawDistance) return level;
  }
  return defaultConfig.levels[defaultConfig.levels.length - 1];
}

export function resetLodState(npcId: NpcId): void {
  lodState.delete(npcId);
}

export function getAllLodStates(): Map<NpcId, { level: LodLevel['level']; enabled: boolean }> {
  return new Map(lodState);
}

export function configureLod(config: Partial<LodVisibilityConfig>): void {
  Object.assign(defaultConfig, config);
}
