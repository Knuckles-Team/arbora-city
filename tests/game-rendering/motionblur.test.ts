// spec: MOTIONBLUR-R001
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/rendering/motion-blur/intensity';
describe('MOTIONBLUR-R001', () => {
  it('exports function setMotionBlurIntensity', () => {
    expect(typeof mod.setMotionBlurIntensity).toBe('function');
  });
  it('function setMotionBlurIntensity is exported', () => {
    expect(typeof mod.setMotionBlurIntensity).toBe('function');
  });
  it('function getMotionBlurIntensity is exported', () => {
    expect(typeof mod.getMotionBlurIntensity).toBe('function');
  });
  it('function setMotionBlurIntensityRange is exported', () => {
    expect(typeof mod.setMotionBlurIntensityRange).toBe('function');
  });
  it('function getMotionBlurIntensityConfig is exported', () => {
    expect(typeof mod.getMotionBlurIntensityConfig).toBe('function');
  });
});
