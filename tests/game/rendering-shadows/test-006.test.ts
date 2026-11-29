// GAME-RENDERING-SHADOWS test — Shadow receiving
// Test for GAME-RENDERING-SHADOWS-R006

import { describe, it, expect } from 'vitest';
import { receiveShadow, getShadowReceivers, countShadowReceivers } from '../../../src/game/rendering/shadows/receive.js';

describe('GAME-RENDERING-SHADOWS-R006 — Shadow receiving', () => {
  it('should register a shadow receiver', () => {
    const receiver = receiveShadow(
      'ground', { x: 0, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      { w: 100, h: 100 },
      'shadow_1',
    );
    expect(receiver.id).toBe('ground');
    expect(receiver.receiveShadow).toBe(true);
  });

  it('should normalize surface normal', () => {
    const receiver = receiveShadow(
      'normalize_test', { x: 0, y: 0, z: 0 },
      { x: 3, y: 4, z: 0 },
      { w: 10, h: 10 },
      'shadow_1',
    );
    // Normal should be normalized
    const len = Math.sqrt(
      receiver.normal.x ** 2 +
      receiver.normal.y ** 2 +
      receiver.normal.z ** 2,
    );
    expect(len).toBeCloseTo(1, 6);
  });

  it('should get receivers for a map', () => {
    const receivers = getShadowReceivers('shadow_1');
    expect(receivers.length).toBeGreaterThanOrEqual(1);
  });

  it('should count receivers', () => {
    const count = countShadowReceivers();
    expect(count).toBeGreaterThanOrEqual(0);
  });

  it('should return normalized Y for Y-up surface', () => {
    const receiver = receiveShadow(
      'yup_test', { x: 0, y: 0, z: 0 },
      { x: 0, y: 1, z: 0 },
      { w: 5, h: 5 },
      'test_map',
    );
    expect(receiver.normal.y).toBeCloseTo(1, 6);
  });

  it('should handle X-normal', () => {
    const receiver = receiveShadow(
      'x_normal_test', { x: 0, y: 0, z: 0 },
      { x: 1, y: 0, z: 0 },
      { w: 5, h: 5 },
      'test_map',
    );
    expect(receiver.normal.x).toBeCloseTo(1, 6);
  });

  it('should get receivers with empty map', () => {
    const receivers = getShadowReceivers('nonexistent_map');
    expect(receivers).toBeDefined();
    expect(Array.isArray(receivers)).toBe(true);
  });
});
