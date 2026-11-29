// GAME-RENDERING-LOD test — LOD definition
// Test for GAME-RENDERING-LOD-R001

import { describe, it, expect } from 'vitest';
import { defineStandardLOD, defineLODLevels, getLODDefinition, getLODLevel, getAllLODDefinitions, type LODLevel } from '../../../src/game/rendering/lod/define.js';

describe('GAME-RENDERING-LOD-R001 — LOD definition', () => {
  it('should define a standard LOD set', () => {
    defineStandardLOD('test_lod_0', 3);
    const def = getLODDefinition('test_lod_0');
    expect(def).toBeDefined();
    expect(def?.objectId).toBe('test_lod_0');
    expect(def?.levels.length).toBe(3);
  });

  it('should define custom LOD levels', () => {
    const levels: LODLevel[] = [
      { index: 0, complexity: 1.0, description: 'high' },
      { index: 1, complexity: 0.5, description: 'mid' },
    ];
    defineLODLevels('custom_lod', levels);
    const def = getLODDefinition('custom_lod');
    expect(def).toBeDefined();
    expect(def?.levels.length).toBe(2);
  });

  it('should retrieve an LOD by ID', () => {
    defineStandardLOD('retrieve_test', 4);
    const def = getLODDefinition('retrieve_test');
    expect(def).toBeDefined();
    expect(def?.objectId).toBe('retrieve_test');
  });

  it('should return null for unknown ID', () => {
    const def = getLODDefinition('nonexistent');
    expect(def).toBeNull();
  });

  it('should get all LOD definitions', () => {
    defineStandardLOD('list_test_1', 2);
    defineStandardLOD('list_test_2', 3);
    const defs = getAllLODDefinitions();
    expect(defs.length).toBeGreaterThanOrEqual(2);
  });

  it('should get a specific LOD level', () => {
    defineStandardLOD('level_test', 4);
    const level = getLODLevel('level_test', 0);
    expect(level).toBeDefined();
    expect(level?.index).toBe(0);
    expect(level?.complexity).toBe(1.0);
  });
});
