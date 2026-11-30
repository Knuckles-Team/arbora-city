// spec: MOTIONBLUR-R003
import { describe, it, expect } from 'vitest';
import { renderMotionBlur, setMotionBlurQuality, getMotionBlurQuality } from '../../../src/rendering/motion-blur/render.ts';
describe('MOTIONBLUR-R003', () => {
  it('exports renderMotionBlur', () => {
    expect(typeof renderMotionBlur).toBe('function');
  });
  it('exports setMotionBlurQuality', () => {
    expect(typeof setMotionBlurQuality).toBe('function');
  });
  it('exports getMotionBlurQuality', () => {
    expect(typeof getMotionBlurQuality).toBe('function');
  });
});
