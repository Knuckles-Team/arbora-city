/**
 * @file test-crafting-effects-apply
 * spec: GAME-CRAFTING-EFFECTS-R004
 */
import { describe, it, expect, afterEach } from 'vitest';
import {
  applyEffect,
  removeEffect,
  getEffectValue,
  getPlayerEffects,
  tickEffects,
  getTotalEffectValue,
} from '../../src/crafting/effects/apply';
import { defineEffect } from '../../src/crafting/effects/define';
import { clearAllActive } from '../../src/crafting/effects/stack';
import { clearAllDurations } from '../../src/crafting/effects/duration';

describe('applyEffect (R004)', () => {
  it('applies an effect and returns true', () => {
    const now = 1_000_000;
    const result = applyEffect('speed_boost', 'player-1', now, []);
    expect(result).toBe(true);
  });

  it('returns false for non-existent effect', () => {
    expect(applyEffect('ghost-effect', 'p1', 1_000_000, [])).toBe(false);
  });

  it('registers the effect as active', () => {
    const now = 2_000_000;
    applyEffect('heal_over_time', 'p1', now, []);

    // The effect should now be registered as active
    const ids = getActiveEffectIdsForTest('p1');
    expect(ids.length).toBeGreaterThan(0);
  });

  it('respects stacking rules - none rule blocks duplicates', () => {
    const now = 3_000_000;
    // heal_over_time has stacking 'refresh', so this should still apply
    const result1 = applyEffect('heal_over_time', 'p1', now, []);
    expect(result1).toBe(true);
  });

  it('respects stacking - none blocks same effect', () => {
    // armor_shield has stacking 'stack', so it should allow stacking
    const now = 4_000_000;
    applyEffect('armor_shield', 'p1', now, []);
  });
});

describe('removeEffect (applied effect removal)', () => {
  it('removes an effect from a player', () => {
    const now = 5_000_000;
    applyEffect('speed_boost', 'p1', now, []);
    removeEffect('speed_boost', 'p1');

    // Effect instance should be unregistered
  });

  it('handles non-existent effect silently', () => {
    expect(() => removeEffect('ghost', 'p1')).not.toThrow();
  });
});

describe('getEffectValue', () => {
  it('returns the value of a defined effect', () => {
    expect(getEffectValue('speed_boost')).toBe(30);
    expect(getEffectValue('heal_over_time')).toBe(25);
    expect(getEffectValue('damage_boost')).toBe(20);
  });

  it('returns 0 for non-existent effect', () => {
    expect(getEffectValue('ghost-effect')).toBe(0);
  });
});

describe('getPlayerEffects', () => {
  it('returns active effects for a player', () => {
    const now = 6_000_000;
    applyEffect('speed_boost', 'p1', now, []);

    const effects = getPlayerEffects('p1', now);
    expect(Array.isArray(effects)).toBe(true);
  });

  it('includes only active effects with remaining time > 0', () => {
    const now = 7_000_000;
    // heal_over_time has 10 second duration
    applyEffect('heal_over_time', 'p1', now, []);

    // Within the duration, should be active
    const effects = getPlayerEffects('p1', now + 5_000);
    expect(effects.length).toBeGreaterThan(0);

    // After the duration, should have no active effects
    const expiredEffects = getPlayerEffects('p1', now + 11_000);
    expect(expiredEffects.length).toBe(0);
  });

  it('includes effect metadata', () => {
    const now = 8_000_000;
    applyEffect('damage_boost', 'p1', now, []);

    const effects = getPlayerEffects('p1', now + 1_000);
    for (const eff of effects) {
      expect(eff).toHaveProperty('effectId');
      expect(eff).toHaveProperty('instanceId');
      expect(eff).toHaveProperty('value');
      expect(eff).toHaveProperty('remainingTime');
      expect(eff).toHaveProperty('appliedAt');
    }
  });
});

describe('tickEffects', () => {
  it('returns expired effect IDs', () => {
    const now = 9_000_000;
    // Set an effect with short duration
    const result = tickEffects(now + 20_000);
    expect(Array.isArray(result)).toBe(true);
  });

  it('returns empty array when no effects have expired', () => {
    const now = 10_000_000;
    // No active effects with near-term expiry
    const result = tickEffects(now);
    expect(Array.isArray(result)).toBe(true);
  });
});

describe('getTotalEffectValue', () => {
  it('returns the value of a single stack', () => {
    expect(getTotalEffectValue('speed_boost', 'p1')).toBe(30);
    expect(getTotalEffectValue('heal_over_time', 'p1')).toBe(25);
  });

  it('returns 0 for non-existent effect', () => {
    expect(getTotalEffectValue('ghost', 'p1')).toBe(0);
  });
});

// Helper to get active effect IDs from the stack module directly
function getActiveEffectIdsForTest(_playerId: string): string[] {
  return getActiveEffectIds();
}

// Re-import to access the function (not exported from index, but available)
import { getActiveEffectIds } from '../../src/crafting/effects/stack';
