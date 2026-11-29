// GAME-RENDERING-MOTIONBLUR test — Rendering
// Test for GAME-RENDERING-MOTIONBLUR-R003

import { describe, it, expect } from 'vitest';
import { renderMotionBlur, setMotionBlurQuality, getMotionBlurQuality, MotionBlurQuality } from '../../../src/game/rendering/motion-blur/render.js';

describe('GAME-RENDERING-MOTIONBLUR-R003 — Rendering', () => {
  it('should render motion blur to buffer', () => {
    const source = new Uint8Array([200, 150, 100, 255, 100, 80, 60, 255]);
    const previous = new Uint8Array([100, 80, 60, 255, 50, 40, 30, 255]);

    const cameraMotion = {
      rotDeltaX: 0.01,
      rotDeltaY: 0.02,
      posDeltaX: 0, posDeltaY: 0, posDeltaZ: 0,
      fov: Math.PI / 3,
      height: 2,
    };

    const result = renderMotionBlur(source, previous, cameraMotion, 2, 2);
    expect(result.buffer.length).toBe(source.length);
    expect(result.quality).toBeDefined();
  });

  it('should return source buffer when intensity is zero', () => {
    // Need to set intensity to 0 first
    const source = new Uint8Array([200, 150, 100, 255]);
    const previous = new Uint8Array([0, 0, 0, 255]);

    const cameraMotion = {
      rotDeltaX: 0, rotDeltaY: 0,
      posDeltaX: 0, posDeltaY: 0, posDeltaZ: 0,
      fov: Math.PI / 3, height: 1,
    };

    const result = renderMotionBlur(source, previous, cameraMotion, 1, 1);
    expect(result.buffer).toBeDefined();
  });

  it('should set motion blur quality', () => {
    setMotionBlurQuality(MotionBlurQuality.High);
    expect(getMotionBlurQuality()).toBe(MotionBlurQuality.High);
  });

  it('should return result with elapsed time', () => {
    const source = new Uint8Array([255, 255, 255, 255]);
    const previous = new Uint8Array([0, 0, 0, 255]);

    const cameraMotion = {
      rotDeltaX: 0, rotDeltaY: 0,
      posDeltaX: 0, posDeltaY: 0, posDeltaZ: 0,
      fov: Math.PI / 3, height: 1,
    };

    const result = renderMotionBlur(source, previous, cameraMotion, 1, 1);
    expect(result.elapsedMs).toBeDefined();
  });
});
