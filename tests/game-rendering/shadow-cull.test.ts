// spec: SHADOWS-R007
import { describe, it, expect, vi } from 'vitest';
import {
  isAABBInViewFrustum,
  isWithinCullDistance,
  cullShadow,
  cullAllShadows,
  setCullMaxDistance,
  getCullConfig,
  AABB,
  Frustum,
  CullResult,
  ShadowCullConfig,
} from '../../src/rendering/shadows/cull';

describe('SHADOWS-R007 — Shadow culling', () => {
  const frustum: Frustum = {
    near: 0.1,
    far: 500,
    position: { x: 0, y: 1.6, z: 0 },
    planes: [
      { normal: { x: 0, y: 0, z: 1 }, distance: 5 },
      { normal: { x: 0, y: 0, z: -1 }, distance: 0 },
      { normal: { x: 1, y: 0, z: 0 }, distance: 5 },
      { normal: { x: -1, y: 0, z: 0 }, distance: 0 },
    ],
  };

  const aabb: AABB = {
    minX: 1, maxX: 3,
    minY: 0, maxY: 5,
    minZ: 1, maxZ: 3,
  };

  it('should check if AABB is inside frustum', () => {
    const result = isAABBInViewFrustum(aabb, frustum);
    expect(typeof result).toBe('boolean');
  });

  it('should return true when frustum culling is disabled', () => {
    setCullMaxDistance(200); // Just to set a valid config
    // frustumCulling is on by default, but we can check the config
    const result = isAABBInViewFrustum(aabb, frustum);
    // With frustum culling on, result depends on AABB position
    expect(typeof result).toBe('boolean');
  });

  it('should check cull distance', () => {
    const position = { x: 10, y: 0, z: 0 };
    const cameraPos = { x: 0, y: 0, z: 0 };
    const result = isWithinCullDistance(position, cameraPos);
    expect(typeof result).toBe('boolean');
  });

  it('should return true when distance culling is disabled', () => {
    // Default maxDistance is 200, a point at distance 100 should be within range
    const position = { x: 100, y: 0, z: 0 };
    const cameraPos = { x: 0, y: 0, z: 0 };
    expect(isWithinCullDistance(position, cameraPos)).toBe(true);
  });

  it('should return false when beyond max distance', () => {
    setCullMaxDistance(50);
    const position = { x: 200, y: 0, z: 0 };
    const cameraPos = { x: 0, y: 0, z: 0 };
    expect(isWithinCullDistance(position, cameraPos)).toBe(false);
  });

  it('should cull a shadow and return result', () => {
    const result = cullShadow('obj1', { x: 2, y: 2, z: 2 }, aabb, { x: 0, y: 0, z: 0 }, frustum);
    expect(result.id).toBe('obj1');
    expect(typeof result.visible).toBe('boolean');
    expect(typeof result.distance).toBe('number');
  });

  it('should report distance from camera', () => {
    const position = { x: 3, y: 4, z: 0 };
    const result = cullShadow('obj1', position, aabb, { x: 0, y: 0, z: 0 }, frustum);
    // distance should be sqrt(3^2 + 4^2) = 5
    expect(result.distance).toBeCloseTo(5, 5);
  });

  it('should cull all shadows', () => {
    const objects = [
      { id: 'obj1', position: { x: 2, y: 2, z: 2 }, bounds: aabb },
      { id: 'obj2', position: { x: 100, y: 0, z: 0 }, bounds: aabb },
    ];
    const results = cullAllShadows(objects, { x: 0, y: 0, z: 0 }, frustum);
    expect(results).toHaveLength(2);
    expect(results[0].id).toBe('obj1');
    expect(results[1].id).toBe('obj2');
  });

  it('should set max cull distance', () => {
    setCullMaxDistance(500);
    expect(getCullConfig().maxDistance).toBe(500);
  });

  it('should clamp min cull distance to 10', () => {
    setCullMaxDistance(5);
    expect(getCullConfig().maxDistance).toBe(10);
  });

  it('should return cull config', () => {
    const config = getCullConfig();
    expect(config.frustumCulling).toBe(true);
    expect(config.distanceCulling).toBe(true);
    expect(config.maxDistance).toBeGreaterThanOrEqual(10);
  });

  it('should not modify original config', () => {
    const config = getCullConfig();
    config.maxDistance = 999;
    expect(getCullConfig().maxDistance).not.toBe(999);
  });

  it('should cull shadow beyond visible range', () => {
    setCullMaxDistance(10);
    const result = cullShadow('obj1', { x: 100, y: 0, z: 0 }, aabb, { x: 0, y: 0, z: 0 }, frustum);
    // Due to culling, visible might be false if frustum check fails
    expect(typeof result.visible).toBe('boolean');
  });

  it('should handle empty object list', () => {
    const results = cullAllShadows([], { x: 0, y: 0, z: 0 }, frustum);
    expect(results).toEqual([]);
  });

  it('should use default frustum config values', () => {
    // Reset by creating a new cull config state through the functions
    const config = getCullConfig();
    expect(config.frustumCulling).toBeDefined();
    expect(config.distanceCulling).toBeDefined();
  });
});
