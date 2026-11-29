// GAME-RENDERING-SHADOWS test — Shadow update
// Test for GAME-RENDERING-SHADOWS-R004

import { describe, it, expect } from 'vitest';
import { generateShadowMap, ShadowMap, ShadowMapResolution } from '../../../src/game/rendering/shadows/generate.js';
import { updateShadowPosition, updateAllShadows, setShadowDirection, getShadowTransform } from '../../../src/game/rendering/shadows/update.js';

describe('GAME-RENDERING-SHADOWS-R004 — Shadow update', () => {
  it('should update shadow position', () => {
    updateShadowPosition('test_light', { x: 5, y: 10, z: 0 }, { x: 0, y: -1, z: 0.5 });
    const transform = getShadowTransform();
    expect(transform.position.x).toBe(5);
    expect(transform.position.y).toBe(10);
  });

  it('should update all shadows', () => {
    const light = generateShadowMap({
      id: 'update_test',
      position: { x: 0, y: 10, z: 0 },
      direction: { x: 0, y: -1, z: 0.5 },
      type: 'directional',
      resolution: ShadowMapResolution.High,
    });
    const result = updateAllShadows([light], 0.016);
    expect(result.objectsUpdated).toBe(1);
  });

  it('should set shadow direction', () => {
    setShadowDirection({ x: 1, y: 0, z: 0 });
    const transform = getShadowTransform();
    expect(transform.direction.x).toBe(1);
    expect(transform.direction.y).toBe(0);
  });

  it('should normalize direction', () => {
    setShadowDirection({ x: 3, y: 4, z: 0 });
    const transform = getShadowTransform();
    const len = Math.sqrt(transform.direction.x ** 2 + transform.direction.y ** 2 + transform.direction.z ** 2);
    expect(len).toBeCloseTo(1, 6);
  });

  it('should set shadow scale', () => {
    setShadowDirection({ x: 0, y: -1, z: 0 });
    updateShadowPosition('scale_test', { x: 0, y: 10, z: 0 }, { x: 0, y: -1, z: 0 });
    const transform = getShadowTransform();
    expect(transform.scale).toBe(1.0);
  });

  it('should report elapsed time', () => {
    const light = generateShadowMap({
      id: 'time_test',
      position: { x: 0, y: 10, z: 0 },
      direction: { x: 0, y: -1, z: 0.5 },
      type: 'directional',
      resolution: ShadowMapResolution.Low,
    });
    const result = updateAllShadows([light], 0.016);
    expect(result.elapsedMs).toBeDefined();
  });
});
