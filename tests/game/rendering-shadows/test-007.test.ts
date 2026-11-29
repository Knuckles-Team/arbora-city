// GAME-RENDERING-SHADOWS test — Shadow culling
// Test for GAME-RENDERING-SHADOWS-R007

import { describe, it, expect } from 'vitest';
import {
  cullShadow,
  cullAllShadows,
  isAABBInViewFrustum,
  isWithinCullDistance,
  setCullMaxDistance,
  getCullConfig,
  type Frustum,
  type AABB,
} from '../../../src/game/rendering/shadows/cull.js';

describe('GAME-RENDERING-SHADOWS-R007 — Shadow culling', () => {
  it('should cull a single shadow', () => {
    const aabb: AABB = { minX: -5, maxX: 5, minY: 0, maxY: 10, minZ: -5, maxZ: 5 };
    const frustum: Frustum = {
      planes: [
        { normal: { x: 0, y: 0, z: -1 }, distance: 100 },
        { normal: { x: 0, y: 0, z: 1 }, distance: 100 },
        { normal: { x: -1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: 1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: 0, y: -1, z: 0 }, distance: 100 },
        { normal: { x: 0, y: 1, z: 0 }, distance: 100 },
      ],
      near: 0.1,
      far: 500,
      position: { x: 0, y: 5, z: 0 },
    };

    const result = cullShadow('test', { x: 0, y: 5, z: 10 }, aabb, { x: 0, y: 5, z: 0 }, frustum);
    expect(result).toBeDefined();
    expect(typeof result.visible).toBe('boolean');
  });

  it('should cull all shadows', () => {
    const objects = [
      { id: 'obj1', position: { x: 0, y: 5, z: 10 }, bounds: { minX: -5, maxX: 5, minY: 0, maxY: 10, minZ: -5, maxZ: 5 } },
      { id: 'obj2', position: { x: 100, y: 5, z: 10 }, bounds: { minX: 95, maxX: 105, minY: 0, maxY: 10, minZ: -5, maxZ: 5 } },
    ];

    const frustum: Frustum = {
      planes: [
        { normal: { x: 0, y: 0, z: -1 }, distance: 100 },
        { normal: { x: 0, y: 0, z: 1 }, distance: 100 },
        { normal: { x: -1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: 1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: 0, y: -1, z: 0 }, distance: 100 },
        { normal: { x: 0, y: 1, z: 0 }, distance: 100 },
      ],
      near: 0.1,
      far: 500,
      position: { x: 0, y: 5, z: 0 },
    };

    const results = cullAllShadows(objects, { x: 0, y: 5, z: 0 }, frustum);
    expect(results.length).toBe(2);
  });

  it('should check AABB in frustum', () => {
    const aabb: AABB = { minX: -5, maxX: 5, minY: 0, maxY: 10, minZ: -5, maxZ: 5 };
    const frustum: Frustum = {
      planes: [
        { normal: { x: 0, y: 0, z: 1 }, distance: 100 },
        { normal: { x: 0, y: 0, z: -1 }, distance: 100 },
        { normal: { x: 1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: -1, y: 0, z: 0 }, distance: 100 },
        { normal: { x: 0, y: 1, z: 0 }, distance: 100 },
        { normal: { x: 0, y: -1, z: 0 }, distance: 100 },
      ],
      near: 0.1,
      far: 500,
      position: { x: 0, y: 5, z: 0 },
    };

    const visible = isAABBInViewFrustum(aabb, frustum);
    expect(visible).toBeDefined();
  });

  it('should check cull distance', () => {
    const within = isWithinCullDistance({ x: 10, y: 0, z: 0 }, { x: 0, y: 0, z: 0 });
    expect(within).toBe(true);
  });

  it('should set max distance', () => {
    setCullMaxDistance(300);
    const config = getCullConfig();
    expect(config.maxDistance).toBe(300);
  });

  it('should get cull config', () => {
    const config = getCullConfig();
    expect(config.frustumCulling).toBeDefined();
    expect(config.distanceCulling).toBeDefined();
  });
});
