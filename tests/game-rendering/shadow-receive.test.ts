// spec: SHADOWS-R006
import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  receiveShadow,
  sampleShadowOnSurface,
  getShadowReceivers,
  disableShadowReceive,
  removeShadowReceiver,
  countShadowReceivers,
  ShadowReceiver,
  ShadowSampleResult,
} from '../../src/rendering/shadows/receive.js';
import { resetShadowReceiveStore } from '../../src/rendering/shadows/receive.js';

describe('SHADOWS-R006 — Shadow receiving on surfaces', () => {
  beforeEach(() => { resetShadowReceiveStore(); });
  const shadowMap = {
    id: 'map1',
    resolution: 1024,
    depths: new Float32Array(1024 * 1024),
    lightId: 'light1',
    viewProjection: new Float32Array(16),
  };

  it('should register a surface as a shadow receiver', () => {
    const receiver = receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 10 }, 'map1');
    expect(receiver.id).toBe('surface1');
    expect(receiver.receiveShadow).toBe(true);
    expect(receiver.shadowMapId).toBe('map1');
    expect(receiver.extent).toEqual({ w: 10, h: 10 });
  });

  it('should normalize the surface normal', () => {
    const receiver = receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 3, y: 4, z: 0 }, { w: 1, h: 1 }, 'map1');
    const len = Math.sqrt(receiver.normal.x ** 2 + receiver.normal.y ** 2 + receiver.normal.z ** 2);
    expect(len).toBeCloseTo(1, 5);
  });

  it('should default normal to +Y if zero', () => {
    const receiver = receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { w: 1, h: 1 }, 'map1');
    expect(receiver.normal.x).toBe(0);
    expect(receiver.normal.y).toBe(1);
    expect(receiver.normal.z).toBe(0);
  });

  it('should sample shadow on surface', () => {
    const receiver = receiveShadow('surface1', { x: 250, y: 0, z: 250 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 10 }, 'map1');
    const result = sampleShadowOnSurface(receiver, 0.5, 0.5, shadowMap);
    expect(result).toBeDefined();
    expect(result.inShadow).toBeDefined();
    expect(result.factor).toBeDefined();
  });

  it('should return no shadow when receiver is disabled', () => {
    const receiver = receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 10 }, 'map1');
    receiver.receiveShadow = false;
    const result = sampleShadowOnSurface(receiver, 0.5, 0.5, shadowMap);
    expect(result.factor).toBe(0);
    expect(result.inShadow).toBe(false);
  });

  it('should compute hit point correctly', () => {
    const receiver = receiveShadow('surface1', { x: 100, y: 5, z: 200 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 20 }, 'map1');
    const result = sampleShadowOnSurface(receiver, 0.5, 0.5, shadowMap);
    expect(result.hitPoint.y).toBe(5);
  });

  it('should get all receivers for a shadow map', () => {
    receiveShadow('s1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map1');
    receiveShadow('s2', { x: 1, y: 0, z: 1 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map1');
    receiveShadow('s3', { x: 2, y: 0, z: 2 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map2');

    const receivers1 = getShadowReceivers('map1');
    expect(receivers1).toHaveLength(2);

    const receivers2 = getShadowReceivers('map2');
    expect(receivers2).toHaveLength(1);
  });

  it('should disable shadow receiving on a surface', () => {
    const receiver = receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 10 }, 'map1');
    disableShadowReceive('surface1');

    expect(getShadowReceivers('map1')).toHaveLength(0);
  });

  it('should not crash on disabling non-existent surface', () => {
    disableShadowReceive('nonexistent');
  });

  it('should remove a shadow receiver', () => {
    receiveShadow('surface1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 10, h: 10 }, 'map1');
    expect(removeShadowReceiver('surface1')).toBe(true);
    expect(getShadowReceivers('map1')).toHaveLength(0);
  });

  it('should return false when removing non-existent receiver', () => {
    expect(removeShadowReceiver('nonexistent')).toBe(false);
  });

  it('should count active shadow receivers', () => {
    receiveShadow('s1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map1');
    receiveShadow('s2', { x: 1, y: 0, z: 1 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map1');
    disableShadowReceive('s2');
    expect(countShadowReceivers()).toBe(1);
  });

  it('should return zero count when no receivers', () => {
    expect(countShadowReceivers()).toBe(0);
  });

  it('should return zero count after removing all', () => {
    receiveShadow('s1', { x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, { w: 1, h: 1 }, 'map1');
    removeShadowReceiver('s1');
    expect(countShadowReceivers()).toBe(0);
  });

  it('should get full receiver data', () => {
    const receiver = receiveShadow('surface1', { x: 5, y: 3, z: 7 }, { x: 0, y: 1, z: 0.1 }, { w: 20, h: 30 }, 'map1');
    expect(receiver.position).toEqual({ x: 5, y: 3, z: 7 });
    expect(receiver.extent).toEqual({ w: 20, h: 30 });
  });
});
