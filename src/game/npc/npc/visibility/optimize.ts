// GAME-NPC-VISIBILITY-R004

/**
 * Visibility optimization utilities.
 * GAME-NPC-VISIBILITY-R004
 */

import type { NpcId, Vec3 } from '../base-types.js';

export interface VisibilityBatch {
  visibleNpcs: NpcId[];
  hiddenNpcs: NpcId[];
  lastFrame: number;
  totalChecked: number;
  cullingTimeMs: number;
}

export interface VisibilityOptimizer {
  gridSize: number;
  gridColumns: number;
  gridRows: number;
}

const defaultOptimizer: VisibilityOptimizer = {
  gridSize: 20,
  gridColumns: 26,  // 512 / 20
  gridRows: 26,
};

const gridCache = new Map<string, NpcId[]>();

/**
 * Optimize visibility by dividing the map into a grid.
 * GAME-NPC-VISIBILITY-R004
 */
export function buildVisibilityGrid(
  npcPositions: { id: NpcId; pos: Vec3 }[]
): void {
  gridCache.clear();

  for (const npc of npcPositions) {
    const col = Math.floor(npc.pos.x / defaultOptimizer.gridSize);
    const row = Math.floor(npc.pos.y / defaultOptimizer.gridSize);
    const key = `${col},${row}`;

    const existing = gridCache.get(key) || [];
    existing.push(npc.id);
    gridCache.set(key, existing);
  }
}

export function getVisibleInArea(
  origin: Vec3,
  radius: number,
  _includeHidden: boolean = true
): NpcId[] {
  const results = new Set<NpcId>();
  const gridRadius = Math.ceil(radius / defaultOptimizer.gridSize);

  const originCol = Math.floor(origin.x / defaultOptimizer.gridSize);
  const originRow = Math.floor(origin.y / defaultOptimizer.gridSize);

  for (let col = originCol - gridRadius; col <= originCol + gridRadius; col++) {
    for (let row = originRow - gridRadius; row <= originRow + gridRadius; row++) {
      const key = `${col},${row}`;
      const ids = gridCache.get(key);
      if (ids) {
        for (const id of ids) {
          results.add(id);
        }
      }
    }
  }

  return Array.from(results);
}

export function computeBatchStats(npcCount: number, _visibleCount: number, elapsedMs: number): VisibilityBatch {
  return {
    visibleNpcs: [],
    hiddenNpcs: [],
    lastFrame: Date.now(),
    totalChecked: npcCount,
    cullingTimeMs: elapsedMs,
  };
}

export function getGridSize(): number {
  return defaultOptimizer.gridSize;
}

export function setGridSize(size: number): void {
  defaultOptimizer.gridSize = size;
  defaultOptimizer.gridColumns = Math.ceil(512 / size);
  defaultOptimizer.gridRows = Math.ceil(512 / size);
  gridCache.clear();
}

export function clearGrid(): void {
  gridCache.clear();
}
