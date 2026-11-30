// spec: MOTIONBLUR-R002
import { describe, it, expect } from 'vitest';
import { calculateMotionVectors, calculateMotionMagnitude, getMotionVectorAt } from '../../../src/rendering/motion-blur/vector.ts';
describe('MOTIONBLUR-R002', () => {
  it('exports calculateMotionVectors', () => {
    expect(typeof calculateMotionVectors).toBe('function');
  });
  it('exports calculateMotionMagnitude', () => {
    expect(typeof calculateMotionMagnitude).toBe('function');
  });
  it('exports getMotionVectorAt', () => {
    expect(typeof getMotionVectorAt).toBe('function');
  });
});
