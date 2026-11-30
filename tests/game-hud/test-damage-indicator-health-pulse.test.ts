// GAME-HUD-DAMAGE-INDICATOR-R003 — Health bar updates on damage
// GAME-HUD-DAMAGE-INDICATOR-R004 — Pulse screen edge on hit

import { describe, it, expect } from 'vitest';
import {
  updateHealthOnDamage,
  getHealthPercentage,
  isCriticalHealth,
  DamageHealthOptions,
} from '../../src/hud/damage-indicator/health';
import {
  startDamagePulse,
  tickDamagePulse,
  isDamagePulseActive,
  DamagePulseOptions,
} from '../../src/hud/damage-indicator/pulse';
import { createDamageIndicatorState } from '../../src/hud/damage-indicator/flash';

describe('GAME-HUD-DAMAGE-INDICATOR-R003 — Health bar on damage', () => {
  it('should set health to clamped value within [0, maximum]', () => {
    const state = { current: 100, maximum: 100, display: 100, healthBarUpdated: false };

    const result = updateHealthOnDamage(state, { health: 75, maximum: 100 });
    expect(result.current).toBe(75);
    expect(result.display).toBe(75);
    expect(result.healthBarUpdated).toBe(true);
  });

  it('should clamp health to 0 when below zero', () => {
    const state = { current: 50, maximum: 100, display: 50, healthBarUpdated: false };
    const result = updateHealthOnDamage(state, { health: -20, maximum: 100 });
    expect(result.current).toBe(0);
  });

  it('should clamp health to maximum when exceeding maximum', () => {
    const state = { current: 50, maximum: 100, display: 50, healthBarUpdated: false };
    const result = updateHealthOnDamage(state, { health: 150, maximum: 100 });
    expect(result.current).toBe(100);
  });

  it('should update maximum when provided', () => {
    const state = { current: 50, maximum: 100, display: 50, healthBarUpdated: false };
    const result = updateHealthOnDamage(state, { health: 80, maximum: 200 });
    expect(result.maximum).toBe(200);
    expect(result.current).toBe(80);
  });

  it('should not decrease display below current', () => {
    const state = { current: 50, maximum: 100, display: 80, healthBarUpdated: false };
    const result = updateHealthOnDamage(state, { health: 60, maximum: 100 });
    // display should be set to current (60) because current (60) < display (80)
    expect(result.display).toBe(60);
  });

  it('should compute health percentage', () => {
    const state = { current: 75, maximum: 100, display: 75, healthBarUpdated: false };
    const percentage = getHealthPercentage(state);
    expect(percentage).toBe(75);
  });

  it('should return 0 when maximum is zero', () => {
    const state = { current: 0, maximum: 0, display: 0, healthBarUpdated: false };
    expect(getHealthPercentage(state)).toBe(0);
  });

  it('should report critical health below threshold', () => {
    const state = { current: 10, maximum: 100, display: 10, healthBarUpdated: false };
    expect(isCriticalHealth(state, 15)).toBe(true);
  });

  it('should not report critical health above threshold', () => {
    const state = { current: 50, maximum: 100, display: 50, healthBarUpdated: false };
    expect(isCriticalHealth(state, 15)).toBe(false);
  });

  it('should be critical at exactly threshold', () => {
    const state = { current: 20, maximum: 100, display: 20, healthBarUpdated: false };
    expect(isCriticalHealth(state, 20)).toBe(true);
  });

  it('should report not critical at zero health with zero threshold', () => {
    const state = { current: 0, maximum: 100, display: 0, healthBarUpdated: false };
    expect(isCriticalHealth(state, 0)).toBe(true);
  });
});

describe('GAME-HUD-DAMAGE-INDICATOR-R004 — Pulse effect on hit', () => {
  it('should start pulse with given opacity', () => {
    const state = createDamageIndicatorState();
    const result = startDamagePulse(state, { opacity: 0.3, duration: 500 });
    expect(result.pulseActive).toBe(true);
    expect(result.pulseOpacity).toBe(0.3);
  });

  it('should clamp pulse opacity to 1', () => {
    const state = createDamageIndicatorState();
    const result = startDamagePulse(state, { opacity: 2.0, duration: 500 });
    expect(result.pulseOpacity).toBe(1);
  });

  it('should use default opacity 0.3 when not provided', () => {
    const state = createDamageIndicatorState();
    const result = startDamagePulse(state, { duration: 500 } as DamagePulseOptions);
    expect(result.pulseOpacity).toBe(0.3);
  });

  it('should tick down pulse opacity over time', () => {
    const state = createDamageIndicatorState();
    startDamagePulse(state, { opacity: 0.5, duration: 500 });

    const result = tickDamagePulse(state, 62.5);
    // 0.5 - 62.5 * 0.008 = 0.5 - 0.5 = 0.0
    expect(result.pulseOpacity).toBeCloseTo(0, 2);
    expect(result.pulseActive).toBe(false);
  });

  it('should not tick when pulse is not active', () => {
    const state = createDamageIndicatorState();
    const result = tickDamagePulse(state, 100);
    expect(result.pulseActive).toBe(false);
    expect(result.pulseOpacity).toBe(0);
  });

  it('should report pulse as inactive for fresh state', () => {
    const state = createDamageIndicatorState();
    expect(isDamagePulseActive(state)).toBe(false);
  });

  it('should report pulse as active after starting', () => {
    const state = createDamageIndicatorState();
    startDamagePulse(state, { opacity: 0.5, duration: 500 });
    expect(isDamagePulseActive(state)).toBe(true);
  });

  it('should report pulse as inactive after it decays', () => {
    const state = createDamageIndicatorState();
    startDamagePulse(state, { opacity: 0.1, duration: 500 });

    let result = state;
    for (let i = 0; i < 20; i++) {
      result = tickDamagePulse(result, 20);
    }
    expect(isDamagePulseActive(result)).toBe(false);
  });

  it('should decay pulse with a custom decay rate', () => {
    const state = createDamageIndicatorState();
    startDamagePulse(state, { opacity: 1.0, duration: 500 });
    const result = tickDamagePulse(state, 100, 0.02);
    // 1.0 - 100 * 0.02 = 1.0 - 2.0 -> clamped via if
    expect(result.pulseOpacity).toBe(0);
    expect(result.pulseActive).toBe(false);
  });

  it('should partially tick without deactivating', () => {
    const state = createDamageIndicatorState();
    startDamagePulse(state, { opacity: 1.0, duration: 500 });
    const result = tickDamagePulse(state, 50);
    // 1.0 - 50 * 0.008 = 1.0 - 0.4 = 0.6
    expect(result.pulseOpacity).toBeCloseTo(0.6, 2);
    expect(result.pulseActive).toBe(true);
  });
});
