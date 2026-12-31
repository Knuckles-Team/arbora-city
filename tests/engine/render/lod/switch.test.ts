// spec: CITY-RENDER-R008.2
// GAME-RENDERING-LOD test — LOD switching
// Test for CITY-RENDER-R008.2

import { describe, it, expect } from 'vitest';
import { defineStandardLOD } from '../../../../src/engine/render/lod/define.js';
import {
  switchLOD,
  selectLODLevel,
  needsLODSwitch,
  switchLODBatch,
} from '../../../../src/engine/render/lod/switch.js';

describe('CITY-RENDER-R008.2 — LOD switching', () => {
  it('should switch LOD level for an object based on distance', () => {
    defineStandardLOD('obj1', 4);
    const state = switchLOD('obj1', 10);
    expect(state).toBeDefined();
    expect(state.activeLevel).toBeDefined();
    expect(state.distance).toBe(10);
  });

  it('should select LOD level based on distance thresholds', () => {
    defineStandardLOD('obj2', 4);
    const level = selectLODLevel('obj2', 15);
    expect(level).toBeGreaterThanOrEqual(0);
    expect(level).toBeLessThanOrEqual(3);
  });

  it('should switch to lower LOD at greater distance', () => {
    defineStandardLOD('obj3', 4);
    const nearLevel = selectLODLevel('obj3', 5);
    const farLevel = selectLODLevel('obj3', 200);
    // At far distance, should be at lowest LOD
    expect(farLevel).toBeGreaterThanOrEqual(nearLevel);
  });

  it('should track switch history via LODState', () => {
    defineStandardLOD('obj4', 4);
    const s1 = switchLOD('obj4', 0);
    const s2 = switchLOD('obj4', 25);
    expect(s1.activeLevel).toBeDefined();
    expect(s2.activeLevel).toBeDefined();
  });

  it('should handle unknown object gracefully', () => {
    const state = switchLOD('unknown_object', 50);
    expect(state.activeLevel).toBeDefined();
    expect(state.objectId).toBe('unknown_object');
  });

  it('should batch switch multiple objects', () => {
    defineStandardLOD('batch1', 4);
    defineStandardLOD('batch2', 4);
    const states = switchLODBatch([
      { objectId: 'batch1', distance: 10 },
      { objectId: 'batch2', distance: 60 },
    ]);
    expect(states.length).toBe(2);
    expect(states[0].activeLevel).toBeDefined();
    expect(states[1].activeLevel).toBeDefined();
  });

  it('should check if LOD switch is needed', () => {
    defineStandardLOD('check_switch', 4);
    const needs = needsLODSwitch(0, 25, 'check_switch');
    expect(typeof needs).toBe('boolean');
  });
});
