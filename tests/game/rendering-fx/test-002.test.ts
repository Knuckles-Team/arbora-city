// GAME-RENDERING-FX test — Motion blur effect
// Test for GAME-RENDERING-FX-R002

import { describe, it, expect } from 'vitest';
import { applyMotionBlurEffect, applyMotionBlurToBuffer, velocityFromRotationDelta } from '../../../src/game/rendering/fx/blur.js';

describe('GAME-RENDERING-FX-R002 — Motion blur', () => {
  it('should apply motion blur with velocity > 0', () => {
    const [r, g, b] = applyMotionBlurEffect(200, 150, 100, 100, 75, 50, 0.5);
    // Should blend toward previous frame
    expect(r).toBeLessThan(200);
    expect(g).toBeLessThan(150);
    expect(b).toBeLessThan(100);
  });

  it('should return original pixels when velocity is 0', () => {
    const [r, g, b] = applyMotionBlurEffect(200, 150, 100, 100, 75, 50, 0);
    expect(r).toBe(200);
    expect(g).toBe(150);
    expect(b).toBe(100);
  });

  it('should clamp output to valid range', () => {
    const [r, g, b] = applyMotionBlurEffect(255, 255, 255, 0, 0, 0, 0.3);
    expect(r).toBeLessThanOrEqual(255);
    expect(g).toBeLessThanOrEqual(255);
    expect(b).toBeLessThanOrEqual(255);
    expect(r).toBeGreaterThanOrEqual(0);
  });

  it('should blend buffers correctly', () => {
    const current = new Uint8Array([255, 200, 150, 255, 100, 80, 60, 255]);
    const previous = new Uint8Array([100, 80, 60, 255, 50, 40, 30, 255]);
    const result = applyMotionBlurToBuffer(current, previous, 0.5);
    expect(result.length).toBe(8);
    // First pixel should be a blend
    expect(result[0]).toBeGreaterThanOrEqual(100);
    expect(result[0]).toBeLessThanOrEqual(255);
  });

  it('should compute velocity from rotation delta', () => {
    const velocity = velocityFromRotationDelta(0.01, 0.02);
    expect(velocity).toBeGreaterThan(0);
    expect(velocity).toBeLessThan(1);
  });

  it('should compute zero velocity for zero rotation', () => {
    const velocity = velocityFromRotationDelta(0, 0);
    expect(velocity).toBe(0);
  });
});
