// GAME-CRAFTING-EFFECTS-R001
// Define item effects applied by crafted items.

import { type EffectDefinition, type EffectId, type EffectType, type StackingRule } from '../types.js';

const effects: Map<EffectId, EffectDefinition> = new Map();

/**
 * Define a new effect for crafted items.
 * Implements GAME-CRAFTING-EFFECTS-R001.
 */
export function defineEffect(
  id: EffectId,
  name: string,
  type: EffectType,
  value: number,
  duration: number,
  stacking: StackingRule = 'none',
  icon: string = 'effect-default',
  description: string = '',
): EffectDefinition {
  const existing = effects.get(id);
  if (existing) return existing;

  const effect: EffectDefinition = {
    id,
    name,
    type,
    value,
    duration,
    stacking,
    icon,
    description,
  };

  effects.set(id, effect);
  return effect;
}

/**
 * Get an effect by ID.
 */
export function getEffect(id: EffectId): EffectDefinition | null {
  return effects.get(id) ?? null;
}

/**
 * Remove an effect.
 */
export function removeEffect(id: EffectId): boolean {
  return effects.delete(id);
}

/**
 * Get all defined effects.
 */
export function getAllEffects(): EffectDefinition[] {
  return [...effects.values()];
}

/**
 * Get effects by type.
 */
export function getEffectsByType(type: EffectType): EffectDefinition[] {
  return [...effects.values()].filter((e) => e.type === type);
}

/**
 * Check if an effect can stack with another.
 */
export function canStackWith(
  effectA: EffectDefinition,
  effectB: EffectDefinition,
): boolean {
  if (effectA.id === effectB.id) return false;
  if (effectA.stacking === 'none' || effectB.stacking === 'none') return false;
  if (effectA.type !== effectB.type) return false;
  return effectA.stacking === 'stack' || effectB.stacking === 'stack';
}

// Predefined default effects
defineEffect('heal_over_time', 'Heal Over Time', 'health', 25, 10, 'refresh', 'health_icon', 'Restores 25 health over 10 seconds');
defineEffect('speed_boost', 'Speed Boost', 'speed', 30, 30, 'refresh', 'speed_icon', 'Increases movement speed by 30% for 30 seconds');
defineEffect('damage_boost', 'Damage Boost', 'damage', 20, 20, 'refresh', 'damage_icon', 'Increases damage by 20% for 20 seconds');
defineEffect('night_vision', 'Night Vision', 'nightVision', 0, 60, 'refresh', 'nv_icon', 'Provides night vision for 60 seconds');
defineEffect('armor_shield', 'Armor Shield', 'armor', 50, 0, 'stack', 'armor_icon', 'Provides 50 temporary armor (stacks)');
