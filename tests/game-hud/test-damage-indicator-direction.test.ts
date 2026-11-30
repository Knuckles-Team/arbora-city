// GAME-HUD-DAMAGE-INDICATOR-R002 — Show direction arrow for damage

import { describe, it, expect } from 'vitest';
import {
  setDamageDirection,
  clearDamageDirection,
  hasDamageDirection,
  getDamageArrowAngle,
  DirectionOptions,
} from '../../src/hud/damage-indicator/direction';
import { createDamageIndicatorState } from '../../src/hud/damage-indicator/flash';

describe('GAME-HUD-DAMAGE-INDICATOR-R002 — Damage direction indicator', () => {
  it('should set damage direction with given angle and strength', () => {
    const state = createDamageIndicatorState();
    const result = setDamageDirection(state, { angle: 90, strength: 0.8 });
    expect(result.direction).not.toBeNull();
    expect(result.direction!.angle).toBe(90);
    expect(result.direction!.strength).toBe(0.8);
    expect(result.direction!.visible).toBe(true);
  });

  it('should clamp strength to [0, 1] range', () => {
    const state = createDamageIndicatorState();
    const result = setDamageDirection(state, { angle: 45, strength: 2.0 });
    expect(result.direction!.strength).toBe(1);

    const result2 = setDamageDirection({ ...state }, { angle: 45, strength: -0.5 });
    expect(result2.direction!.strength).toBe(0);
  });

  it('should clear the damage direction indicator', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 180, strength: 1.0 });
    expect(hasDamageDirection(state)).toBe(true);

    const result = clearDamageDirection(state);
    expect(result.direction).toBeNull();
    expect(hasDamageDirection(result)).toBe(false);
  });

  it('hasDamageDirection should return false when no direction set', () => {
    const state = createDamageIndicatorState();
    expect(hasDamageDirection(state)).toBe(false);
  });

  it('should handle 0 degree angle', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 0, strength: 0.5 });
    expect(state.direction!.angle).toBe(0);
  });

  it('should handle 360 degree angle', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 360, strength: 0.5 });
    expect(state.direction!.angle).toBe(360);
  });

  it('getDamageArrowAngle should return normalized angle 0-360', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 90, strength: 0.5 });

    // Player looking North (0°), damage from East (90°) -> arrow angle 90°
    const angle = getDamageArrowAngle(state, 0);
    expect(angle).toBe(90);
  });

  it('getDamageArrowAngle should wrap negative values', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 10, strength: 0.5 });

    // Player looking at 90° (East), damage from 10° -> -80° -> 280°
    const angle = getDamageArrowAngle(state, 90);
    expect(angle).toBe(280);
  });

  it('getDamageArrowAngle should handle 360 wrap on subtraction', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 10, strength: 0.5 });

    // Player looking 350°, damage from 10° -> 10 - 350 = -340 -> 20°
    const angle = getDamageArrowAngle(state, 350);
    expect(angle).toBe(20);
  });

  it('getDamageArrowAngle should return 0 when no direction', () => {
    const state = createDamageIndicatorState();
    const angle = getDamageArrowAngle(state, 45);
    expect(angle).toBe(0);
  });

  it('should handle large player heading angles', () => {
    const state = createDamageIndicatorState();
    setDamageDirection(state, { angle: 45, strength: 0.5 });

    // Player looking 720° (two full rotations + 0°)
    const angle = getDamageArrowAngle(state, 720);
    expect(angle).toBe(45);
  });
});
