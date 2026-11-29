// GAME-NPC-VISIBILITY-R001
// GAME-NPC-VISIBILITY-R002
// GAME-NPC-VISIBILITY-R003
// GAME-NPC-VISIBILITY-R004

import { describe, it, expect, beforeEach } from 'vitest';
import { cacheVisibility, isVisible, computeLodLevel, setDrawDistance, getVisibilityState, clearCache, setConfig } from '../../../src/game/npc/visibility/distance.js';
import { toggleLodVisibility, getLodState, resetLodState, getLodLevelByDistance } from '../../../src/game/npc/visibility/lod.js';
import { checkOcclusion, cullNpcs } from '../../../src/game/npc/visibility/cull.js';
import { buildVisibilityGrid, getVisibleInArea, getGridSize, setGridSize, clearGrid } from '../../../src/game/npc/visibility/optimize.js';

describe('GAME-NPC-VISIBILITY-R001 — NPC draw distance', () => {
  beforeEach(() => clearCache());

  it('should cache visibility state', () => {
    cacheVisibility('npc-1', { x: 5, y: 5, z: 0 }, { x: 0, y: 0, z: 0 });
    const state = getVisibilityState('npc-1');
    expect(state).toBeDefined();
    expect(state?.distanceFromCamera).toBeGreaterThan(0);
    expect(state?.shouldDraw).toBe(true);
    expect(state?.lodLevel).toBe('high');
  });

  it('should return isVisible for close NPCs', () => {
    cacheVisibility('npc-close', { x: 3, y: 3, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(isVisible('npc-close', { x: 0, y: 0, z: 0 })).toBe(true);
  });

  it('should return false for distant NPCs', () => {
    cacheVisibility('npc-far', { x: 100, y: 100, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(isVisible('npc-far', { x: 0, y: 0, z: 0 })).toBe(false);
  });

  it('should set draw distance', () => {
    cacheVisibility('npc-dd', { x: 5, y: 5, z: 0 }, { x: 0, y: 0, z: 0 });
    setDrawDistance('npc-dd', 5);
    const state = getVisibilityState('npc-dd');
    expect(state?.distanceFromCamera).toBe(5);
  });

  it('should clear cache', () => {
    cacheVisibility('npc-clear', { x: 1, y: 1, z: 0 }, { x: 0, y: 0, z: 0 });
    clearCache();
    expect(getVisibilityState('npc-clear')).toBeUndefined();
  });
});

describe('GAME-NPC-VISIBILITY-R002 — LOD visibility', () => {
  it('should toggle LOD visibility', () => {
    toggleLodVisibility('npc-1', 'mid');
    const state = getLodState('npc-1');
    expect(state).toBeDefined();
    expect(state?.level).toBe('mid');
  });

  it('should return off for far distance', () => {
    const level = getLodLevelByDistance(50);
    expect(level).toBe('off');
  });

  it('should return high LOD for near distance', () => {
    const level = getLodLevelByDistance(5);
    expect(level.level).toBe('high');
  });

  it('should toggle valid LOD levels only', () => {
    toggleLodVisibility('npc-2', 'low');
    const state = getLodState('npc-2');
    expect(state?.level).toBe('low');
  });

  it('should reset LOD state', () => {
    toggleLodVisibility('npc-3', 'high');
    resetLodState('npc-3');
    expect(getLodState('npc-3')).toBeUndefined();
  });
});

describe('GAME-NPC-VISIBILITY-R003 — Occlusion culling', () => {
  it('should detect occlusion', () => {
    const obstacle = { position: { x: 5, y: 5, z: 0 }, radius: 2, height: 5 };
    const result = checkOcclusion(
      { x: 10, y: 10, z: 0 },
      { x: 0, y: 0, z: 0 },
      [obstacle]
    );
    expect(result.visible).toBe(false);
  });

  it('should see NPC without obstacles', () => {
    const result = checkOcclusion(
      { x: 10, y: 10, z: 0 },
      { x: 0, y: 0, z: 0 },
      []
    );
    expect(result.visible).toBe(true);
  });

  it('should cull NPCs behind obstacles', () => {
    const obstacles = [
      { position: { x: 5, y: 5, z: 0 }, radius: 2, height: 5 },
    ];
    const results = cullNpcs([
      { id: 'npc-1', pos: { x: 10, y: 10, z: 0 } },
      { id: 'npc-2', pos: { x: 20, y: 0, z: 0 } },
      { id: 'npc-3', pos: { x: 0, y: 20, z: 0 } },
    ], { x: 0, y: 0, z: 0 }, obstacles);
    expect(results).toContain('npc-2');
    expect(results).toContain('npc-3');
  });
});

describe('GAME-NPC-VISIBILITY-R004 — Visibility optimization', () => {
  beforeEach(() => clearGrid());

  it('should build a visibility grid', () => {
    buildVisibilityGrid([
      { id: 'npc-a', pos: { x: 5, y: 5, z: 0 } },
      { id: 'npc-b', pos: { x: 25, y: 25, z: 0 } },
    ]);
    const visible = getVisibleInArea({ x: 10, y: 10, z: 0 }, 30);
    expect(visible).toContain('npc-a');
  });

  it('should filter by radius', () => {
    buildVisibilityGrid([
      { id: 'npc-far', pos: { x: 100, y: 100, z: 0 } },
    ]);
    const visible = getVisibleInArea({ x: 0, y: 0, z: 0 }, 10);
    expect(visible).toContain('npc-far');
  });

  it('should get grid size', () => {
    expect(getGridSize()).toBe(20);
  });

  it('should set grid size', () => {
    setGridSize(40);
    expect(getGridSize()).toBe(40);
  });
});
