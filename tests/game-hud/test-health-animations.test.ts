// GAME-HUD-HEALTH-R004 — Animate health bar decreasing when damaged
// GAME-HUD-HEALTH-R005 — Pulse health bar at low health
// GAME-HUD-HEALTH-R006 — Toggle health bar visibility

import { describe, it, expect } from 'vitest';
import { animateHealthDecrease, tickHealthDecrease } from '../../src/hud/health/decrease';
import { pulseHealthBar, getPulseAlpha } from '../../src/hud/health/pulse';
import { toggleHealthBarVisibility, setHealthBarVisibility } from '../../src/hud/health/toggle';
import { createHealthState, updateHealthBar } from '../../src/hud/health/update';

describe('GAME-HUD-HEALTH-R004 — Animate health decrease', () => {
  it('should decrease health bar display and current', () => {
    const state = createHealthState(100);
    const result = animateHealthDecrease(state, { damageAmount: 25, animationSpeed: 1 });
    expect(result.current).toBe(75);
    expect(result.display).toBe(75);
    expect(result.decreaseProgress).toBe(1.0);
  });

  it('should not decrease below 0', () => {
    const state = createHealthState(10);
    const result = animateHealthDecrease(state, { damageAmount: 50, animationSpeed: 1 });
    expect(result.current).toBe(0);
    expect(result.display).toBe(0);
  });

  it('should clamp damage to current health', () => {
    const state = createHealthState(50);
    const result = animateHealthDecrease(state, { damageAmount: 100, animationSpeed: 1 });
    expect(result.current).toBe(0);
  });

  it('should set decreaseProgress to 1.0 on animate', () => {
    const state = createHealthState(100);
    state.decreaseProgress = 0;
    const result = animateHealthDecrease(state, { damageAmount: 10, animationSpeed: 1 });
    expect(result.decreaseProgress).toBe(1.0);
  });

  it('should tick down decrease progress', () => {
    const state = createHealthState(100);
    animateHealthDecrease(state, { damageAmount: 20, animationSpeed: 1 });
    expect(state.decreaseProgress).toBe(1.0);

    const result = tickHealthDecrease(state);
    expect(result.decreaseProgress).toBe(0.95);
  });

  it('should interpolate display toward current during tick', () => {
    const state = createHealthState(100);
    animateHealthDecrease(state, { damageAmount: 20, animationSpeed: 1 });
    const result = tickHealthDecrease(state);
    expect(result.display).toBeCloseTo(80, 2);
  });

  it('should stop ticking when progress reaches zero', () => {
    const state = { current: 80, maximum: 100, display: 80, visible: true, color: { r: 0, g: 0, b: 0, a: 0 } as any, isPulsing: false, pulsePhase: 0, decreaseProgress: 0, healthBarUpdated: false };
    const result = tickHealthDecrease(state);
    expect(result.decreaseProgress).toBe(0);
    expect(result.display).toBe(80);
  });

  it('should tick progress with full interpolation from initial decrease', () => {
    const state = createHealthState(100);
    animateHealthDecrease(state, { damageAmount: 30, animationSpeed: 1 });
    const result = tickHealthDecrease(state);
    expect(result.display).toBeCloseTo(70, 2);
  });

  it('should handle negative damage (no-op)', () => {
    const state = createHealthState(100);
    const result = animateHealthDecrease(state, { damageAmount: -10, animationSpeed: 1 });
    expect(result.current).toBe(100);
    expect(result.display).toBe(100);
  });
});

describe('GAME-HUD-HEALTH-R005 — Pulse health bar at low health', () => {
  it('should pulse when health is at or below threshold', () => {
    // updateHealthBar returns a new object, so we must capture it
    const state = createHealthState(100);
    const updatedState = updateHealthBar(state, { newValue: 20, maximum: 100 });

    const result = pulseHealthBar(updatedState, {
      lowHealthThreshold: 0.3,
      pulseSpeed: 2.0,
      deltaMs: 500,
    });
    expect(result.isPulsing).toBe(true);
  });

  it('should not pulse when health is above threshold', () => {
    const state = createHealthState(100);
    const updatedState = updateHealthBar(state, { newValue: 50, maximum: 100 });

    const result = pulseHealthBar(updatedState, {
      lowHealthThreshold: 0.3,
      pulseSpeed: 2.0,
      deltaMs: 500,
    });
    expect(result.isPulsing).toBe(false);
  });

  it('should increment pulse phase when pulsing', () => {
    const state = createHealthState(100);
    const updatedState = updateHealthBar(state, { newValue: 10, maximum: 100 });
    updatedState.pulsePhase = 0;

    const result = pulseHealthBar(updatedState, {
      lowHealthThreshold: 0.3,
      pulseSpeed: 4.0,
      deltaMs: 500,
    });
    // deltaMs(500) = 0.5, pulsePhase += 4.0 * 0.5 = 2.0
    expect(result.pulsePhase).toBe(2.0);
  });

  it('should not increment pulse phase when not pulsing', () => {
    const state = createHealthState(100);
    const updatedState = updateHealthBar(state, { newValue: 80, maximum: 100 });

    const result = pulseHealthBar(updatedState, {
      lowHealthThreshold: 0.3,
      pulseSpeed: 4.0,
      deltaMs: 500,
    });
    expect(result.pulsePhase).toBe(0);
  });

  it('should calculate correct pulse alpha', () => {
    const alpha = getPulseAlpha(0);
    expect(alpha).toBeCloseTo(0.5 + 0.5 * Math.sin(0)); // 0.5 + 0 = 0.5

    const alphaAtPiHalf = getPulseAlpha(Math.PI / 2);
    expect(alphaAtPiHalf).toBeCloseTo(0.5 + 0.5 * 1); // 1.0

    const alphaAtPi = getPulseAlpha(Math.PI);
    expect(alphaAtPi).toBeCloseTo(0.5 + 0.5 * 0); // 0.5

    const alphaAt3PiHalf = getPulseAlpha(3 * Math.PI / 2);
    expect(alphaAt3PiHalf).toBeCloseTo(0.5 + 0.5 * (-1)); // 0.0
  });

  it('should return a new state object', () => {
    const state = createHealthState(100);
    const updatedState = updateHealthBar(state, { newValue: 10, maximum: 100 });

    const result = pulseHealthBar(updatedState, {
      lowHealthThreshold: 0.3,
      pulseSpeed: 2.0,
      deltaMs: 500,
    });
    expect(result).not.toBe(updatedState);
  });
});

describe('GAME-HUD-HEALTH-R006 — Toggle health bar visibility', () => {
  it('should toggle visibility off', () => {
    const state = createHealthState(100);
    expect(state.visible).toBe(true);

    const result = toggleHealthBarVisibility(state);
    expect(result.visible).toBe(false);
  });

  it('should toggle visibility on', () => {
    const state = createHealthState(100);
    const toggled = toggleHealthBarVisibility(state);

    const result = toggleHealthBarVisibility(toggled);
    expect(result.visible).toBe(true);
  });

  it('should return a new state object', () => {
    const state = createHealthState(100);
    const result = toggleHealthBarVisibility(state);
    expect(result).not.toBe(state);
  });

  it('should set visibility to a specific value', () => {
    const state = createHealthState(100);
    const result = setHealthBarVisibility(state, false);
    expect(result.visible).toBe(false);
  });

  it('setHealthBarVisibility with true should show the bar', () => {
    const state = createHealthState(100);
    const toggled = toggleHealthBarVisibility(state);
    const result = setHealthBarVisibility(toggled, true);
    expect(result.visible).toBe(true);
  });

  it('should return a new state from setHealthBarVisibility', () => {
    const state = createHealthState(100);
    const result = setHealthBarVisibility(state, false);
    expect(result).not.toBe(state);
  });
});
