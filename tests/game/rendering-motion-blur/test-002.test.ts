// GAME-RENDERING-MOTIONBLUR test — Motion vectors
// Test for GAME-RENDERING-MOTIONBLUR-R002

import { describe, it, expect } from 'vitest';
import { calculateMotionVectors, calculateMotionMagnitude, getMotionVectorAt, type CameraMotion } from '../../../src/game/rendering/motion-blur/vector.js';

describe('GAME-RENDERING-MOTIONBLUR-R002 — Motion vectors', () => {
  it('should calculate motion vectors for a frame', () => {
    const camera: CameraMotion = {
      rotDeltaX: 0.01,
      rotDeltaY: 0.02,
      posDeltaX: 0, posDeltaY: 0, posDeltaZ: 0,
      fov: Math.PI / 3,
      height: 600,
    };

    const vectors = calculateMotionVectors(camera, 100, 100);
    expect(vectors).toBeDefined();
    expect(vectors.length).toBe(100 * 100 * 2);
  });

  it('should calculate motion magnitude from rotation', () => {
    const mag = calculateMotionMagnitude(0.01, 0.02, 600);
    expect(mag).toBeGreaterThan(0);
  });

  it('should return zero magnitude for zero rotation', () => {
    const mag = calculateMotionMagnitude(0, 0, 600);
    expect(mag).toBe(0);
  });

  it('should get motion vector at valid coordinates', () => {
    const camera: CameraMotion = {
      rotDeltaX: 0.01, rotDeltaY: 0.02,
      posDeltaX: 0, posDeltaY: 0, posDeltaZ: 0,
      fov: Math.PI / 3, height: 100,
    };
    const vectors = calculateMotionVectors(camera, 100, 100);
    const vec = getMotionVectorAt(vectors, 100, 50, 50);
    expect(vec).toBeDefined();
    expect(typeof vec.magnitude).toBe('number');
  });

  it('should return zero vector for out-of-bounds coordinates', () => {
    const vec = getMotionVectorAt(new Float32Array(), 100, -1, -1);
    expect(vec.dx).toBe(0);
    expect(vec.dy).toBe(0);
    expect(vec.magnitude).toBe(0);
  });
});
