// spec: VIGNETTE-R003
import { describe, it, expect } from 'vitest';
import { setVignetteStyle, getVignetteStyle, setVignetteSharpness, setVignetteAspectRatio, calculateVignetteFactor, getVignetteStyleConfig } from '../../../src/rendering/vignette/style.ts';
describe('VIGNETTE-R003', () => {
  it('exports setVignetteStyle', () => {
    expect(typeof setVignetteStyle).toBe('function');
  });
  it('exports getVignetteStyle', () => {
    expect(typeof getVignetteStyle).toBe('function');
  });
  it('exports setVignetteSharpness', () => {
    expect(typeof setVignetteSharpness).toBe('function');
  });
  it('exports setVignetteAspectRatio', () => {
    expect(typeof setVignetteAspectRatio).toBe('function');
  });
  it('exports calculateVignetteFactor', () => {
    expect(typeof calculateVignetteFactor).toBe('function');
  });
  it('exports getVignetteStyleConfig', () => {
    expect(typeof getVignetteStyleConfig).toBe('function');
  });
});
