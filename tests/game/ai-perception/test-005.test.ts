// spec: CITY-NPC-R003.5
// GAME-AI-PERCEPTION-T1005
// T-1005: Apply fog of war — Fog applied

import { describe, it, expect } from 'vitest';
import { applyFogOfWar, getDiscoveredAreas, getVisibleAreas } from '../../../src/game/ai/ai/perception/fog.js';

describe('T-1005: applyFogOfWar', () => {
  it('should mark areas within range as visible', () => {
    const areas = [
      { id: 'a1', position: { x: 0, z: 0 }, radius: 10, discovered: false, visible: false },
      { id: 'a2', position: { x: 100, z: 100 }, radius: 10, discovered: false, visible: false },
    ];
    const state = applyFogOfWar({ x: 0, z: 0 }, areas, 50);
    expect(state.aiVisibleAreas.has('a1')).toBe(true);
    expect(state.aiVisibleAreas.has('a2')).toBe(false);
  });

  it('should discover areas within range', () => {
    const areas = [{ id: 'a1', position: { x: 5, z: 5 }, radius: 5, discovered: false, visible: false }];
    const state = applyFogOfWar({ x: 0, z: 0 }, areas, 10);
    const area = state.areas[0];
    expect(area.discovered).toBe(true);
  });

  it('should update visibility of areas', () => {
    const areas = [
      { id: 'a1', position: { x: 5, z: 5 }, radius: 5, discovered: false, visible: false },
    ];
    applyFogOfWar({ x: 0, z: 0 }, areas, 20);
    expect(areas[0].visible).toBe(true);
  });

  it('should track last update time', () => {
    const areas = [{ id: 'a1', position: { x: 0, z: 0 }, radius: 10, discovered: false, visible: false }];
    const state = applyFogOfWar({ x: 0, z: 0 }, areas, 50);
    expect(state.lastUpdate).toBeTypeOf('number');
  });
});

describe('T-1005: getDiscoveredAreas / getVisibleAreas', () => {
  it('should filter discovered areas', () => {
    const areas = [
      { id: 'a1', position: { x: 0, z: 0 }, radius: 10, discovered: true, visible: true },
      { id: 'a2', position: { x: 100, z: 100 }, radius: 10, discovered: false, visible: false },
    ];
    const discovered = getDiscoveredAreas({ areas, aiVisibleAreas: new Set(['a1']), lastUpdate: 0 });
    expect(discovered).toHaveLength(1);
    expect(discovered[0].id).toBe('a1');
  });

  it('should filter visible discovered areas', () => {
    const areas = [
      { id: 'a1', position: { x: 0, z: 0 }, radius: 10, discovered: true, visible: true },
      { id: 'a2', position: { x: 100, z: 100 }, radius: 10, discovered: true, visible: false },
    ];
    const visible = getVisibleAreas({ areas, aiVisibleAreas: new Set(['a1']), lastUpdate: 0 });
    expect(visible).toHaveLength(1);
    expect(visible[0].id).toBe('a1');
  });
});
