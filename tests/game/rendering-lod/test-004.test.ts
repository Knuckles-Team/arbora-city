// GAME-RENDERING-LOD test — LOD fading
// Test for GAME-RENDERING-LOD-R004

import { describe, it, expect } from 'vitest';
import { startLODFade, updateLODFades, getLODFadeOpacity, getFadeState, isFading, clearFades, LODFadeState } from '../../../src/game/rendering/lod/fade.js';

describe('GAME-RENDERING-LOD-R004 — LOD fading', () => {
  it('should set fade duration', () => {
    startLODFade('fade_test', 0, 1, 0.5);
    const state = getFadeState('fade_test');
    expect(state).toBeDefined();
    expect(state?.duration).toBe(0.5);
  });

  it('should default to 0.25s fade duration', () => {
    startLODFade('default_test', 0, 1);
    const state = getFadeState('default_test');
    expect(state?.duration).toBe(0.25);
  });

  it('should track fade state', () => {
    startLODFade('state_test', 0, 1, 1.0);
    const fading = isFading('state_test');
    expect(fading).toBe(true);
  });

  it('should return fade progress via opacity', () => {
    startLODFade('opacity_test', 0, 1, 1.0);
    updateLODFades(0); // No time elapsed
    const opacity = getLODFadeOpacity('opacity_test');
    expect(opacity).toBe(1); // Not started yet
  });

  it('should update fade progress over time', () => {
    startLODFade('progress_test', 0, 1, 1.0);
    updateLODFades(0.5); // Half way
    const opacity = getLODFadeOpacity('progress_test');
    expect(opacity).toBeLessThan(1);
    expect(opacity).toBeGreaterThan(0);
  });

  it('should complete fade at full duration', () => {
    startLODFade('complete_test', 0, 1, 0.1);
    updateLODFades(0.5);
    const state = getFadeState('complete_test');
    expect(state?.progress).toBeGreaterThanOrEqual(1);
  });

  it('should clear all fades', () => {
    startLODFade('clear_1', 0, 1);
    startLODFade('clear_2', 0, 1);
    clearFades();
    expect(isFading('clear_1')).toBe(false);
    expect(isFading('clear_2')).toBe(false);
  });

  it('should return false for non-fading object', () => {
    expect(isFading('not_fading')).toBe(false);
  });

  it('should handle zero duration', () => {
    startLODFade('zero_dur', 0, 1, 0);
    const state = getFadeState('zero_dur');
    expect(state?.duration).toBeGreaterThan(0); // Should clamp to 0.01
  });
});
