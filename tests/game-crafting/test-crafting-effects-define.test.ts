/**
 * @file test-crafting-effects-define
 * spec: GAME-CRAFTING-EFFECTS-R001
 */
import { describe, it, expect } from 'vitest';
import {
  defineEffect,
  getEffect,
  removeEffect,
  getAllEffects,
  getEffectsByType,
  canStackWith,
} from '../../src/crafting/effects/define';
import type { EffectDefinition } from '../../src/crafting/types';

describe('defineEffect (R001)', () => {
  it('creates a new effect and returns it', () => {
    const effect = defineEffect(
      'test-effect',
      'Test Effect',
      'health',
      50,
      20,
      'none',
      'test_icon',
      'A test effect',
    );
    expect(effect.id).toBe('test-effect');
    expect(effect.name).toBe('Test Effect');
    expect(effect.type).toBe('health');
    expect(effect.value).toBe(50);
    expect(effect.duration).toBe(20);
    expect(effect.stacking).toBe('none');
    expect(effect.icon).toBe('test_icon');
    expect(effect.description).toBe('A test effect');
  });

  it('uses default stacking of none', () => {
    const effect = defineEffect('default-stack', 'Def', 'damage', 10, 5);
    expect(effect.stacking).toBe('none');
  });

  it('uses default icon', () => {
    const effect = defineEffect('default-icon', 'Def', 'health', 10, 5, 'stack');
    expect(effect.icon).toBe('effect-default');
  });

  it('uses default empty description', () => {
    const effect = defineEffect('default-desc', 'Def', 'speed', 5, 3);
    expect(effect.description).toBe('');
  });

  it('returns existing effect when re-defined with same ID', () => {
    const e1 = defineEffect('dup', 'Dup', 'damage', 10, 5);
    const e2 = defineEffect('dup', 'Modified', 'damage', 20, 10);
    expect(e2.name).toBe('Dup'); // Should return the original, not overwrite
  });
});

describe('getEffect', () => {
  it('returns an effect by ID', () => {
    defineEffect('query-effect', 'Query', 'health', 25, 15);
    const effect = getEffect('query-effect');
    expect(effect).not.toBeNull();
    expect(effect!.name).toBe('Query');
  });

  it('returns null for non-existent effect', () => {
    expect(getEffect('ghost-effect')).toBeNull();
  });
});

describe('removeEffect', () => {
  it('removes an effect and returns true', () => {
    defineEffect('remove-this', 'Remove', 'stamina', 10, 5);
    expect(removeEffect('remove-this')).toBe(true);
    expect(getEffect('remove-this')).toBeNull();
  });

  it('returns false for non-existent effect', () => {
    expect(removeEffect('ghost')).toBe(false);
  });
});

describe('getAllEffects', () => {
  it('returns all defined effects including defaults', () => {
    const effects = getAllEffects();
    expect(Array.isArray(effects)).toBe(true);
    expect(effects.length).toBeGreaterThan(0);

    // Check predefined effects exist
    const ids = effects.map((e) => e.id);
    expect(ids).toContain('heal_over_time');
    expect(ids).toContain('speed_boost');
    expect(ids).toContain('damage_boost');
    expect(ids).toContain('night_vision');
    expect(ids).toContain('armor_shield');
  });

  it('includes user-defined effects', () => {
    defineEffect('user-effect', 'User', 'health', 100, 30);
    const effects = getAllEffects();
    const ids = effects.map((e) => e.id);
    expect(ids).toContain('user-effect');
  });
});

describe('getEffectsByType', () => {
  it('returns effects of a specific type', () => {
    defineEffect('health-1', 'H1', 'health', 10, 5);
    defineEffect('health-2', 'H2', 'health', 20, 10);
    defineEffect('speed-1', 'S1', 'speed', 5, 3);

    const healthEffects = getEffectsByType('health');
    expect(healthEffects.length).toBeGreaterThanOrEqual(2);

    const speedEffects = getEffectsByType('speed');
    const hasUser = speedEffects.some((e) => e.id === 'speed-1');
    expect(hasUser).toBe(true);
  });

  it('returns all effects of type with only predefined ones', () => {
    const allHealth = getEffectsByType('health');
    // heal_over_time is a health effect
    const hasHeal = allHealth.some((e) => e.id === 'heal_over_time');
    expect(hasHeal).toBe(true);
  });
});

describe('canStackWith', () => {
  it('returns false when both effects are the same ID', () => {
    const effect = defineEffect('stack-test', 'Test', 'damage', 10, 5, 'stack');
    expect(canStackWith(effect, effect)).toBe(false);
  });

  it('returns false when either effect has stacking rule of none', () => {
    const noneEffect = defineEffect('none-stack', 'None', 'damage', 10, 5, 'none');
    const stackEffect = defineEffect('stack-rule', 'Stack', 'damage', 20, 10, 'stack');

    expect(canStackWith(noneEffect, stackEffect)).toBe(false);
    expect(canStackWith(stackEffect, noneEffect)).toBe(false);
  });

  it('returns false when effects have different types', () => {
    const healthEffect = defineEffect('type-hp', 'Hp', 'health', 10, 5);
    const damageEffect = defineEffect('type-dmg', 'Dmg', 'damage', 20, 10);

    expect(canStackWith(healthEffect, damageEffect)).toBe(false);
  });

  it('returns true when at least one effect has stack rule', () => {
    const stackEffect = defineEffect('stack-a', 'A', 'damage', 10, 5, 'stack');
    const refreshEffect = defineEffect('stack-b', 'B', 'damage', 20, 10, 'refresh');
    const noneEffect = defineEffect('stack-c', 'C', 'damage', 30, 15, 'none');

    expect(canStackWith(stackEffect, refreshEffect)).toBe(true);
    expect(canStackWith(stackEffect, noneEffect)).toBe(false);
  });

  it('returns false when both have none stacking', () => {
    const e1 = defineEffect('both-none-1', 'A', 'health', 10, 5, 'none');
    const e2 = defineEffect('both-none-2', 'B', 'health', 20, 10, 'none');
    expect(canStackWith(e1, e2)).toBe(false);
  });
});
