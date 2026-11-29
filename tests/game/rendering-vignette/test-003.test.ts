// GAME-RENDERING-VIGNETTE test — Style
// Test for GAME-RENDERING-VIGNETTE-R003

import { describe, it, expect } from 'vitest';
import { setVignetteStyle, getVignetteStyle, setVignetteSharpness, setVignetteAspectRatio, calculateVignetteFactor, getVignetteStyleConfig, VignetteStyle } from '../../../src/game/rendering/vignette/style.js';

describe('GAME-RENDERING-VIGNETTE-R003 — Vignette style', () => {
  it('should set vignette style to soft', () => {
    setVignetteStyle(VignetteStyle.Soft);
    expect(getVignetteStyle()).toBe(VignetteStyle.Soft);
  });

  it('should set vignette style to hard', () => {
    setVignetteStyle(VignetteStyle.Hard);
    expect(getVignetteStyle()).toBe(VignetteStyle.Hard);
  });

  it('should set vignette style to elliptical', () => {
    setVignetteStyle(VignetteStyle.Elliptical);
    expect(getVignetteStyle()).toBe(VignetteStyle.Elliptical);
  });

  it('should set vignette style to circular', () => {
    setVignetteStyle(VignetteStyle.Circular);
    expect(getVignetteStyle()).toBe(VignetteStyle.Circular);
  });

  it('should set vignette sharpness', () => {
    setVignetteSharpness(2.0);
    const config = getVignetteStyleConfig();
    expect(config.sharpness).toBe(2.0);
  });

  it('should set aspect ratio', () => {
    setVignetteAspectRatio(2.0);
    const config = getVignetteStyleConfig();
    expect(config.aspectRatio).toBe(2.0);
  });

  it('should calculate vignette factor at center', () => {
    const factor = calculateVignetteFactor(50, 50, 100, 100);
    // Center should have highest factor (least darkening)
    expect(factor).toBeGreaterThanOrEqual(0);
  });

  it('should calculate vignette factor at corner', () => {
    const centerFactor = calculateVignetteFactor(50, 50, 100, 100);
    const cornerFactor = calculateVignetteFactor(0, 0, 100, 100);
    // Corner should be darker (lower factor)
    expect(cornerFactor).toBeLessThanOrEqual(centerFactor);
  });

  it('should clamp sharpness', () => {
    setVignetteSharpness(10);
    const config = getVignetteStyleConfig();
    expect(config.sharpness).toBeLessThanOrEqual(5.0);
  });

  it('should get style config', () => {
    const config = getVignetteStyleConfig();
    expect(config.style).toBeDefined();
    expect(config.sharpness).toBeDefined();
  });
});
