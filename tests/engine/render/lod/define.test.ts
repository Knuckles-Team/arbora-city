// spec: CITY-RENDER-R008.1
// GAME-RENDERING-LOD test — LOD definition
// Test for CITY-RENDER-R008.1

import { describe, it, expect, beforeEach } from 'vitest';
import {
  defineStandardLOD,
  defineLODLevels,
  getLODDefinition,
  getLODLevel,
  getAllLODDefinitions,
  getLodClass,
  lodLevels,
  registerLodClass,
  resetLodClasses,
  type LODLevel,
  type LodLevelDef,
} from '../../../../src/engine/render/lod/define.js';

describe('CITY-RENDER-R008.1 — LOD definition', () => {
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

// --- CITY-RENDER-R008.1: the class-based levels ─────────────────────────────────

describe('class-based LOD levels', () => {
  beforeEach(() => resetLodClasses())

  it('defines the four default levels for an unknown class', () => {
    const levels = lodLevels('unknown-class')
    expect(levels).toEqual([
      { index: 0, mesh: 'full' },
      { index: 1, mesh: 'reduced' },
      { index: 2, mesh: 'simple' },
      { index: 3, mesh: 'billboard' },
    ])
  })

  it('registers a class with its own custom levels', () => {
    registerLodClass('kiosk', [
      { index: 0, mesh: 'bar' },
      { index: 1, mesh: 'kiosk-reduced' },
      { index: 2, mesh: 'kiosk-simple' },
      { index: 3, mesh: 'kiosk-billboard' },
    ])
    const def = getLodClass('kiosk')
    expect(def?.name).toBe('kiosk')
    expect(lodLevels('kiosk').map((l) => l.mesh)).toEqual(['bar', 'kiosk-reduced', 'kiosk-simple', 'kiosk-billboard'])
  })

  it('refuses a class that is not exactly four levels', () => {
    const three: LodLevelDef[] = [
      { index: 0, mesh: 'a' },
      { index: 1, mesh: 'b' },
      { index: 2, mesh: 'c' },
    ]
    expect(() => registerLodClass('bad', three)).toThrow('LOD_CLASS_BAD_LEVELS')
  })

  it('refuses a re-registration of a class', () => {
    registerLodClass('kiosk-again', [
      { index: 0, mesh: 'a' }, { index: 1, mesh: 'b' }, { index: 2, mesh: 'c' }, { index: 3, mesh: 'd' },
    ])
    expect(() =>
      registerLodClass('kiosk-again', [
        { index: 0, mesh: 'x' }, { index: 1, mesh: 'y' }, { index: 2, mesh: 'z' }, { index: 3, mesh: 'w' },
      ]),
    ).toThrow('LOD_CLASS_DUPLICATE')
  })
})
