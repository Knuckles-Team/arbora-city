// GAME-RENDERING-POSTPIPELINE test — Pipeline order
// Test for GAME-RENDERING-POSTPIPELINE-R001

import { describe, it, expect } from 'vitest';
import { type OrderedEffect, definePipelineOrder, getDefaultOrder, getSortedEffects, insertEffect, removeEffect, getEffectAt, getEffectCount } from '../../../src/game/rendering/post-pipeline/order.js';

describe('GAME-RENDERING-POSTPIPELINE-R001 — Pipeline order', () => {
  it('should define pipeline order', () => {
    const order = definePipelineOrder([
      { name: 'bloom', priority: 1 },
      { name: 'motionBlur', priority: 2 },
    ]);
    expect(order.effects.length).toBe(2);
  });

  it('should return default order', () => {
    const order = getDefaultOrder();
    expect(order.length).toBeGreaterThanOrEqual(1);
  });

  it('should sort effects by priority', () => {
    const effects: OrderedEffect[] = [
      { name: 'vignette', priority: 3 },
      { name: 'bloom', priority: 1 },
      { name: 'motionBlur', priority: 2 },
    ];
    const sorted = getSortedEffects(effects);
    expect(sorted[0].name).toBe('bloom');
    expect(sorted[1].name).toBe('motionBlur');
    expect(sorted[2].name).toBe('vignette');
  });

  it('should insert an effect at a position', () => {
    const effects: OrderedEffect[] = [{ name: 'bloom', priority: 1 }];
    const newEffects = insertEffect(effects, { name: 'motionBlur', priority: 2 });
    expect(newEffects.length).toBe(2);
  });

  it('should remove an effect', () => {
    const effects: OrderedEffect[] = [
      { name: 'bloom', priority: 1 },
      { name: 'motionBlur', priority: 2 },
    ];
    const filtered = removeEffect(effects, 'bloom');
    expect(filtered.length).toBe(1);
    expect(filtered[0].name).toBe('motionBlur');
  });

  it('should get effect at index', () => {
    const effects: OrderedEffect[] = [
      { name: 'bloom', priority: 1 },
      { name: 'motionBlur', priority: 2 },
    ];
    const effect = getEffectAt(effects, 0);
    expect(effect?.name).toBe('bloom');
  });

  it('should count effects', () => {
    const effects: OrderedEffect[] = [
      { name: 'bloom', priority: 1 },
      { name: 'motionBlur', priority: 2 },
      { name: 'dof', priority: 3 },
    ];
    expect(getEffectCount(effects)).toBe(3);
  });
});
