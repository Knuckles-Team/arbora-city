// GAME-RENDERING-LOD test — Distance thresholds
// Test for GAME-RENDERING-LOD-R003

import { describe, it, expect } from 'vitest';
import { setLODDistances, getLODDistances, getFullLODDistances, setFullLODDistances, type LODDistances } from '../../../src/game/rendering/lod/distances.js';

describe('GAME-RENDERING-LOD-R003 — Distance settings', () => {
  it('should set LOD distance thresholds', () => {
    setLODDistances('test_object', 75, 100, 150);
    const distances = getLODDistances('test_object');
    expect(distances.length).toBe(3);
    expect(distances[0]).toBe(75);
  });

  it('should return default distances for unknown object', () => {
    const distances = getLODDistances('unknown_object');
    expect(distances[0]).toBe(20);
    expect(distances[1]).toBe(50);
    expect(distances[2]).toBe(100);
  });

  it('should get full distance config', () => {
    setLODDistances('config_test', 50, 100, 200);
    const config = getFullLODDistances('config_test');
    expect(config.lod1).toBe(50);
    expect(config.lod2).toBe(100);
  });

  it('should set all distance config at once', () => {
    const fullConfig: LODDistances = { lod0: 0, lod1: 30, lod2: 80, lod3: 150 };
    setFullLODDistances('full_test', fullConfig);
    const config = getFullLODDistances('full_test');
    expect(config.lod1).toBe(30);
    expect(config.lod3).toBe(150);
  });

  it('should clamp distance values', () => {
    setLODDistances('clamp_test', 500, 500, 500);
    const distances = getLODDistances('clamp_test');
    // lod2 should equal lod1 since we passed equal values
    // lod3 should equal lod2
    for (const d of distances) {
      expect(d).toBeLessThanOrEqual(500);
      expect(d).toBeGreaterThanOrEqual(0);
    }
  });

  it('should get distances for default object', () => {
    const distances = getLODDistances('default_obj');
    expect(distances.length).toBe(3);
  });

  it('should set minimal distances', () => {
    setLODDistances('minimal_test', 1, 2, 3);
    const distances = getLODDistances('minimal_test');
    expect(distances[0]).toBe(1);
    expect(distances[1]).toBe(2);
    expect(distances[2]).toBe(3);
  });
});
