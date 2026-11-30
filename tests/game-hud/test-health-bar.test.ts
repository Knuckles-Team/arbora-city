// GAME-HUD-HEALTH-R002 — Update health bar value
// GAME-HUD-HEALTH-R003 — Change health bar color by percentage
//
// Logic tests that work in both jsdom and node environments.
// Canvas rendering tests are in test-health-bar-canvas.test.ts (jsdom only).

import { describe, it, expect } from 'vitest';
import { updateHealthBar, createHealthState, HealthUpdateOptions } from '../../src/hud/health/update';
import { changeHealthBarColor, getColorForHealth, ColorChangeOptions } from '../../src/hud/health/color';

describe('GAME-HUD-HEALTH-R002 — Update health bar value', () => {
  it('should update health to a new value', () => {
    const state = createHealthState(100);
    const result = updateHealthBar(state, { newValue: 75, maximum: 100 });
    expect(result.current).toBe(75);
    expect(result.display).toBe(75);
  });

  it('should clamp newValue to maximum', () => {
    const state = createHealthState(100);
    const result = updateHealthBar(state, { newValue: 150, maximum: 100 });
    expect(result.current).toBe(100);
  });

  it('should clamp newValue to 0 when negative', () => {
    const state = createHealthState(100);
    const result = updateHealthBar(state, { newValue: -10, maximum: 100 });
    expect(result.current).toBe(0);
  });

  it('should update maximum', () => {
    const state = createHealthState(100);
    const result = updateHealthBar(state, { newValue: 50, maximum: 200 });
    expect(result.maximum).toBe(200);
    expect(result.current).toBe(50);
  });

  it('should create a health state with defaults', () => {
    const state = createHealthState(100);
    expect(state.current).toBe(100);
    expect(state.maximum).toBe(100);
    expect(state.display).toBe(100);
    expect(state.visible).toBe(true);
    expect(state.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    expect(state.isPulsing).toBe(false);
    expect(state.pulsePhase).toBe(0);
    expect(state.decreaseProgress).toBe(0);
    expect(state.healthBarUpdated).toBe(false);
  });

  it('should create state with any maximum value', () => {
    const state = createHealthState(200);
    expect(state.current).toBe(200);
    expect(state.maximum).toBe(200);
  });
});

describe('GAME-HUD-HEALTH-R003 — Change health bar color', () => {
  it('should return green for high health percentage', () => {
    const state = createHealthState(100);
    const result = changeHealthBarColor(state, { healthPercentage: 0.8 });
    expect(result.color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
  });

  it('should return yellow for medium health percentage', () => {
    const state = createHealthState(100);
    const result = changeHealthBarColor(state, { healthPercentage: 0.5 });
    expect(result.color).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
  });

  it('should return red for low health percentage', () => {
    const state = createHealthState(100);
    const result = changeHealthBarColor(state, { healthPercentage: 0.2 });
    expect(result.color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
  });

  it('should not modify the original state (returns new object)', () => {
    const state = createHealthState(100);
    const result = changeHealthBarColor(state, { healthPercentage: 0.5 });
    expect(result).not.toBe(state);
  });

  it('should get green color from helper for high health', () => {
    const color = getColorForHealth(0.7);
    expect(color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
  });

  it('should get yellow color from helper for medium health', () => {
    const color = getColorForHealth(0.4);
    expect(color).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
  });

  it('should get red color from helper for low health', () => {
    const color = getColorForHealth(0.1);
    expect(color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
  });

  it('should handle edge case at 0.6 boundary', () => {
    const color1 = getColorForHealth(0.61);
    const color2 = getColorForHealth(0.59);
    expect(color1).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
    expect(color2).toEqual({ r: 255, g: 200, b: 34, a: 1.0 });
  });

  it('should handle 0% health percentage', () => {
    const color = getColorForHealth(0);
    expect(color).toEqual({ r: 255, g: 34, b: 34, a: 1.0 });
  });

  it('should handle 100% health percentage', () => {
    const color = getColorForHealth(1.0);
    expect(color).toEqual({ r: 34, g: 255, b: 34, a: 1.0 });
  });
});
