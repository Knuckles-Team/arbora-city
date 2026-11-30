// spec: SHADOWS-R004
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  updateShadowPosition,
  updateAllShadows,
  setShadowDirection,
  setShadowScale,
  getShadowTransform,
  ShadowTransform,
  ShadowUpdateResult,
} from '../../src/rendering/shadows/update.js';
import { resetShadowUpdateStore } from '../../src/rendering/shadows/update.js';

describe('SHADOWS-R004 — Shadow position update', () => {
  beforeEach(() => { resetShadowUpdateStore(); });
  it('should update shadow position for a light', () => {
    updateShadowPosition('light1', { x: 10, y: 20, z: 5 }, { x: 0, y: -1, z: 0.5 });
    const transform = getShadowTransform();
    expect(transform.position).toEqual({ x: 10, y: 20, z: 5 });
  });

  it('should normalize the direction vector', () => {
    updateShadowPosition('light1', { x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 });
    const transform = getShadowTransform();
    // normalized (3,4,0) = (0.6, 0.8, 0)
    expect(transform.direction.x).toBeCloseTo(0.6, 5);
    expect(transform.direction.y).toBeCloseTo(0.8, 5);
    expect(transform.direction.z).toBeCloseTo(0, 5);
  });

  it('should handle zero direction gracefully', () => {
    updateShadowPosition('light1', { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    const transform = getShadowTransform();
    // Direction should remain at default (normalized) or stay as-is
    expect(transform.direction).toBeDefined();
  });

  it('should update shadow maps based on light position', () => {
    const map = {
      id: 'map1',
      resolution: 1024,
      depths: new Float32Array(1024 * 1024),
      lightId: 'light1',
      viewProjection: new Float32Array(16),
    };
    updateShadowPosition('light1', { x: 5, y: 10, z: 3 }, { x: 0, y: -1, z: 0 });
    const result = updateAllShadows([map], 0.016);

    expect(result.objectsUpdated).toBe(1);
    expect(result.elapsedMs).toBeCloseTo(16, 0);
    // viewProjection[12-14] should reflect the position
    expect(map.viewProjection[12]).toBe(-5);
    expect(map.viewProjection[13]).toBe(-10);
    expect(map.viewProjection[14]).toBeCloseTo(-3 + 0 * 0.016 * 10, 5);
  });

  it('should update multiple shadow maps', () => {
    const map1 = {
      id: 'm1', resolution: 512,
      depths: new Float32Array(512 * 512),
      lightId: 'l1', viewProjection: new Float32Array(16),
    };
    const map2 = {
      id: 'm2', resolution: 256,
      depths: new Float32Array(256 * 256),
      lightId: 'l2', viewProjection: new Float32Array(16),
    };
    const result = updateAllShadows([map1, map2], 0.016);
    expect(result.objectsUpdated).toBe(2);
  });

  it('should return empty result for no maps', () => {
    const result = updateAllShadows([], 0.016);
    expect(result.objectsUpdated).toBe(0);
  });

  it('should set shadow direction', () => {
    setShadowDirection({ x: 0, y: -1, z: 0 });
    const transform = getShadowTransform();
    expect(transform.direction.y).toBeCloseTo(-1, 5);
    expect(transform.direction.x).toBeCloseTo(0, 5);
    expect(transform.direction.z).toBeCloseTo(0, 5);
  });

  it('should normalize setShadowDirection', () => {
    setShadowDirection({ x: 10, y: -10, z: 0 });
    const transform = getShadowTransform();
    const len = Math.sqrt(transform.direction.x ** 2 + transform.direction.y ** 2 + transform.direction.z ** 2);
    expect(len).toBeCloseTo(1, 5);
  });

  it('should set shadow scale', () => {
    setShadowScale(2.0);
    const transform = getShadowTransform();
    expect(transform.scale).toBe(2);
  });

  it('should clamp shadow scale to minimum 0.1', () => {
    setShadowScale(0.01);
    const transform = getShadowTransform();
    expect(transform.scale).toBe(0.1);
  });

  it('should return a copy of the current transform', () => {
    const transform1 = getShadowTransform();
    updateShadowPosition('light1', { x: 99, y: 99, z: 99 }, { x: 0, y: -1, z: 0 });
    const transform2 = getShadowTransform();
    expect(transform1.position.x).not.toBe(transform2.position.x);
    expect(transform2.position.x).toBe(99);
  });

  it('should use default initial position', () => {
    const transform = getShadowTransform();
    expect(transform.position.y).toBe(10);
    expect(transform.rotation).toBe(0);
    expect(transform.scale).toBe(1);
  });
});
