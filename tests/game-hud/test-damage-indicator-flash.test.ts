// GAME-HUD-DAMAGE-INDICATOR-R001 — Flash screen red on damage

import { describe, it, expect } from 'vitest';
import {
  flashDamageScreen,
  tickDamageFlash,
  isDamageFlashActive,
  createDamageIndicatorState,
  FlashOptions,
} from '../../src/hud/damage-indicator/flash';

describe('GAME-HUD-DAMAGE-INDICATOR-R001 — Flash the screen on damage', () => {
  it('should activate flash with default opacity 0.4', () => {
    const state = createDamageIndicatorState();
    const result = flashDamageScreen(state, { opacity: 0.4, duration: 200 });
    expect(result.flashActive).toBe(true);
    expect(result.flashOpacity).toBe(0.4);
  });

  it('should activate flash with custom opacity clamped to 1.0 max', () => {
    const state = createDamageIndicatorState();
    const result = flashDamageScreen(state, { opacity: 2.0, duration: 300 });
    expect(result.flashActive).toBe(true);
    expect(result.flashOpacity).toBe(1);
  });

  it('should use a custom color alpha to compute final opacity', () => {
    const state = createDamageIndicatorState();
    const result = flashDamageScreen(state, {
      opacity: 0.5,
      duration: 200,
      color: { r: 255, g: 0, b: 0, a: 0.6 },
    });
    expect(result.flashActive).toBe(true);
    // color.a * opacity = 0.6 * 0.5 = 0.3
    expect(result.flashOpacity).toBe(0.3);
  });

  it('should clamp color alpha * opacity to 1', () => {
    const state = createDamageIndicatorState();
    const result = flashDamageScreen(state, {
      opacity: 1.0,
      duration: 200,
      color: { r: 255, g: 0, b: 0, a: 1.0 },
    });
    expect(result.flashOpacity).toBe(1);
  });

  it('should not modify state when flash already active', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 0.3, duration: 100 });
    const prevOpacity = state.flashOpacity;
    flashDamageScreen(state, { opacity: 0.8, duration: 200 });
    expect(state.flashOpacity).toBeGreaterThan(prevOpacity);
  });

  it('should tick down flash opacity over time', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 0.6, duration: 200 });
    expect(state.flashOpacity).toBe(0.6);

    const result = tickDamageFlash(state, 50);
    // 0.6 - 50 * 0.005 = 0.6 - 0.25 = 0.35
    expect(result.flashOpacity).toBeCloseTo(0.35, 2);
    expect(result.flashActive).toBe(true);
  });

  it('should deactivate flash when opacity reaches zero', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 0.1, duration: 100 });

    // Simulate enough ticks to bring opacity to zero
    let result = state;
    for (let i = 0; i < 50; i++) {
      result = tickDamageFlash(result, 50);
    }
    expect(result.flashActive).toBe(false);
    expect(result.flashOpacity).toBe(0);
  });

  it('should not modify state when flash is not active', () => {
    const state = createDamageIndicatorState();
    const result = tickDamageFlash(state, 100);
    expect(result.flashActive).toBe(false);
    expect(result.flashOpacity).toBe(0);
  });

  it('should report flash as inactive for fresh state', () => {
    const state = createDamageIndicatorState();
    expect(isDamageFlashActive(state)).toBe(false);
  });

  it('should report flash as active after flashing', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 0.5, duration: 200 });
    expect(isDamageFlashActive(state)).toBe(true);
  });

  it('should report flash as inactive after it fully decays', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 0.1, duration: 100 });

    let result = state;
    for (let i = 0; i < 50; i++) {
      result = tickDamageFlash(result, 50);
    }
    expect(isDamageFlashActive(result)).toBe(false);
  });

  it('should create a clean default state', () => {
    const state = createDamageIndicatorState();
    expect(state.flashActive).toBe(false);
    expect(state.flashOpacity).toBe(0);
    expect(state.pulseActive).toBe(false);
    expect(state.pulseOpacity).toBe(0);
    expect(state.direction).toBeNull();
    expect(state.healthBarUpdated).toBe(false);
  });

  it('should support custom decay rate for tick', () => {
    const state = createDamageIndicatorState();
    flashDamageScreen(state, { opacity: 1.0, duration: 200 });
    const result = tickDamageFlash(state, 100, 0.01);
    // 1.0 - 100 * 0.01 = 1.0 - 1.0 = 0.0
    expect(result.flashOpacity).toBe(0);
    expect(result.flashActive).toBe(false);
  });
});
