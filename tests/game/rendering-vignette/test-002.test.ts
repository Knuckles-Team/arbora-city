// GAME-RENDERING-VIGNETTE test — Color
// Test for GAME-RENDERING-VIGNETTE-R002

import { describe, it, expect } from 'vitest';
import { setVignetteColor, getVignetteColor, applyVignetteColor, applyVignetteColorToBuffer, setVignetteColorPreset } from '../../../src/game/rendering/vignette/color.js';

describe('GAME-RENDERING-VIGNETTE-R002 — Vignette color', () => {
  it('should set vignette color', () => {
    setVignetteColor(255, 100, 50);
    const color = getVignetteColor();
    expect(color.r).toBe(255);
    expect(color.g).toBe(100);
    expect(color.b).toBe(50);
  });

  it('should apply vignette color tint', () => {
    setVignetteColor(255, 0, 0, true);
    const [r, g, b] = applyVignetteColor(200, 200, 200);
    expect(r).toBeGreaterThan(200); // More red
    expect(g).toBeLessThan(200);
    expect(b).toBeLessThan(200);
  });

  it('should apply color tint to buffer', () => {
    setVignetteColor(255, 0, 0, true);
    const buffer = new Uint8Array([200, 200, 200, 255, 100, 100, 100, 255]);
    const result = applyVignetteColorToBuffer(buffer, 2, 2);
    expect(result.length).toBe(8);
  });

  it('should not tint when disabled', () => {
    setVignetteColor(255, 0, 0, false);
    const [r, g, b] = applyVignetteColor(200, 150, 100);
    expect(r).toBe(200);
    expect(g).toBe(150);
    expect(b).toBe(100);
  });

  it('should set color preset to black', () => {
    setVignetteColorPreset('black');
    const color = getVignetteColor();
    expect(color.r).toBe(0);
    expect(color.g).toBe(0);
    expect(color.b).toBe(0);
  });

  it('should set color preset to brown', () => {
    setVignetteColorPreset('brown');
    const color = getVignetteColor();
    expect(color.r).toBe(80);
    expect(color.g).toBe(50);
    expect(color.b).toBe(30);
  });

  it('should set color preset to warm', () => {
    setVignetteColorPreset('warm');
    const color = getVignetteColor();
    expect(color.r).toBe(200);
  });

  it('should set color preset to cool', () => {
    setVignetteColorPreset('cool');
    const color = getVignetteColor();
    expect(color.b).toBe(200);
  });
});
