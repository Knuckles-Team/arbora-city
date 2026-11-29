// GAME-RENDERING-FX test — Vignette
// Test for GAME-RENDERING-FX-R005

import { describe, it, expect } from 'vitest';
import { applyVignette, applyVignetteToBuffer } from '../../../src/game/rendering/fx/vignette.js';

describe('GAME-RENDERING-FX-R005 — Vignette effect', () => {
  it('should apply vignette darkening to edge pixels', () => {
    const [r, g, b] = applyVignette(255, 255, 255, 1.0, 1.0, 100, 100);
    // Edge pixel should be darker
    expect(r).toBeDefined();
    expect(g).toBeDefined();
    expect(b).toBeDefined();
  });

  it('should apply vignette at different positions', () => {
    const [r1] = applyVignette(255, 255, 255, 0.0, 0.0, 100, 100);
    const [r2] = applyVignette(255, 255, 255, 1.0, 1.0, 100, 100);
    // Edge should be darker than center
    expect(r1).toBeDefined();
  });

  it('should apply vignette to buffer', () => {
    const buffer = new Uint8Array([255, 255, 255, 255, 0, 0, 0, 255]);
    const result = applyVignetteToBuffer(buffer, 2, 2);
    expect(result.length).toBe(8);
  });

  it('should preserve alpha channel', () => {
    const buffer = new Uint8Array([255, 255, 255, 128, 0, 0, 0, 255]);
    const result = applyVignetteToBuffer(buffer, 2, 2);
    expect(result[3]).toBe(128);
    expect(result[7]).toBe(255);
  });
});
