// spec: VIGNETTE-R002
import { describe, it, expect } from 'vitest';
import * as mod from '../../src/rendering/vignette/color';
describe('VIGNETTE-R002', () => {
  it('exports function setVignetteColor', () => {
    expect(typeof mod.setVignetteColor).toBe('function');
  });
  it('function setVignetteColor is exported', () => {
    expect(typeof mod.setVignetteColor).toBe('function');
  });
  it('function getVignetteColor is exported', () => {
    expect(typeof mod.getVignetteColor).toBe('function');
  });
  it('function applyVignetteColor is exported', () => {
    expect(typeof mod.applyVignetteColor).toBe('function');
  });
  it('function applyVignetteColorToBuffer is exported', () => {
    expect(typeof mod.applyVignetteColorToBuffer).toBe('function');
  });
  it('function setVignetteColorPreset is exported', () => {
    expect(typeof mod.setVignetteColorPreset).toBe('function');
  });
});
