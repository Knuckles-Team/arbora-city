// spec: GAME-ITEMS-CONSUMABLES-R002
import { describe, it, expect } from 'vitest';
import { useConsumable, stackBuff, getActiveBuffs, tickBuffs, ConsumableUseResult, BuffState } from '../../src/items/consumables/use';
import type { InventoryItem, ConsumableDefinition } from '../../src/items/types';

function createInventoryItem(instanceId: string, quantity: number): InventoryItem {
  return {
    instanceId,
    definitionId: 'health_potion',
    quantity,
    durability: 0,
    customData: {},
    equipped: false,
    slotType: null,
  };
}

function createConsumableDef(): ConsumableDefinition {
  return {
    id: 'health_potion',
    name: 'Health Potion',
    description: 'Restores health',
    category: 'consumable',
    stackable: true,
    stackSize: 10,
    maxDurability: 0,
    icon: 'icons/health_potion.png',
    rarity: 'common',
    effectId: 'heal',
    effectDuration: 30,
    effectValue: 25,
    canStack: true,
  };
}

describe('GAME-ITEMS-CONSUMABLES-R002 — Use a consumable', () => {
  it('should apply a consumable effect and consume the item', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 2)]]);
    const def = createConsumableDef();
    const result = useConsumable(inventory, 'pot_1', 3, def);
    expect(result.success).toBe(true);
    expect(result.consumed).toBe(true);
    expect(result.buff).not.toBeNull();
    expect(result.buff?.value).toBe(25);
    expect(result.buff?.durationRemaining).toBe(30);
    expect(result.buff?.currentStacks).toBe(1);
  });

  it('should decrease quantity on use', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 3)]]);
    const def = createConsumableDef();
    useConsumable(inventory, 'pot_1', 3, def);
    expect(inventory.get('pot_1')?.quantity).toBe(2);
  });

  it('should remove the instance when quantity reaches zero', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 1)]]);
    const def = createConsumableDef();
    useConsumable(inventory, 'pot_1', 3, def);
    expect(inventory.has('pot_1')).toBe(false);
  });

  it('should return error when consumable instance not found', () => {
    const inventory = new Map<string, InventoryItem>();
    const def = createConsumableDef();
    const result = useConsumable(inventory, 'nonexistent', 3, def);
    expect(result.success).toBe(false);
    expect(result.error).toContain('not found');
  });

  it('should return error when consumable has zero quantity', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 0)]]);
    const def = createConsumableDef();
    const result = useConsumable(inventory, 'pot_1', 3, def);
    expect(result.success).toBe(false);
    expect(result.error).toContain('empty');
  });

  it('should set effectId from definition', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 1)]]);
    const def = createConsumableDef();
    def.effectId = 'buff_speed';
    const result = useConsumable(inventory, 'pot_1', 3, def);
    expect(result.buff?.effectId).toBe('buff_speed');
  });

  it('should fallback effectId when null', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 1)]]);
    const def = createConsumableDef();
    def.effectId = null;
    const result = useConsumable(inventory, 'pot_1', 3, def);
    expect(result.buff?.effectId).toBe('consumable_health_potion');
  });

  it('should use definition name for buff name', () => {
    const inventory = new Map([['pot_1', createInventoryItem('pot_1', 1)]]);
    const def = createConsumableDef();
    const result = useConsumable(inventory, 'pot_1', 3, def);
    expect(result.buff?.effectName).toBe('Health Potion');
  });
});

describe('stackBuff', () => {
  it('should stack when effect IDs match and under limit', () => {
    const buff: BuffState = {
      effectId: 'heal', effectName: 'Heal', value: 10,
      durationRemaining: 30, maxStacks: 3, currentStacks: 1,
    };
    const result = stackBuff(buff, 'heal', 3);
    expect(result).not.toBeNull();
    expect(result?.currentStacks).toBe(2);
  });

  it('should return null when effect IDs do not match', () => {
    const buff: BuffState = {
      effectId: 'heal', effectName: 'Heal', value: 10,
      durationRemaining: 30, maxStacks: 3, currentStacks: 1,
    };
    const result = stackBuff(buff, 'speed', 3);
    expect(result).toBeNull();
  });

  it('should return null when at max stacks', () => {
    const buff: BuffState = {
      effectId: 'heal', effectName: 'Heal', value: 10,
      durationRemaining: 30, maxStacks: 3, currentStacks: 3,
    };
    const result = stackBuff(buff, 'heal', 3);
    expect(result).toBeNull();
  });

  it('should create a new buff object without mutating the original', () => {
    const buff: BuffState = {
      effectId: 'heal', effectName: 'Heal', value: 10,
      durationRemaining: 30, maxStacks: 3, currentStacks: 1,
    };
    const result = stackBuff(buff, 'heal', 3);
    expect(buff.currentStacks).toBe(1);
    expect(result?.currentStacks).toBe(2);
  });
});

describe('getActiveBuffs', () => {
  it('should return only buffs with remaining duration', () => {
    const buffs = new Map<string, BuffState>();
    buffs.set('buff1', { effectId: 'buff1', effectName: 'B1', value: 10, durationRemaining: 10, maxStacks: 3, currentStacks: 1 });
    buffs.set('buff2', { effectId: 'buff2', effectName: 'B2', value: 20, durationRemaining: 0, maxStacks: 3, currentStacks: 1 });
    const active = getActiveBuffs(buffs);
    expect(active.length).toBe(1);
    expect(active[0].effectId).toBe('buff1');
  });

  it('should return empty array when no active buffs', () => {
    const buffs = new Map<string, BuffState>();
    expect(getActiveBuffs(buffs)).toHaveLength(0);
  });
});

describe('tickBuffs', () => {
  it('should reduce buff duration by tick amount', () => {
    const buffs = new Map([['b1', {
      effectId: 'b1', effectName: 'B1', value: 10,
      durationRemaining: 10, maxStacks: 3, currentStacks: 1,
    }]]);
    tickBuffs(buffs, 2000); // 2 seconds
    const buff = buffs.get('b1');
    expect(buff?.durationRemaining).toBeCloseTo(8, 5);
  });

  it('should clamp duration to zero', () => {
    const buffs = new Map([['b1', {
      effectId: 'b1', effectName: 'B1', value: 10,
      durationRemaining: 0.5, maxStacks: 3, currentStacks: 1,
    }]]);
    tickBuffs(buffs, 5000); // 5 seconds
    const buff = buffs.get('b1');
    expect(buff?.durationRemaining).toBe(0);
  });

  it('should return the same map reference', () => {
    const buffs = new Map<string, BuffState>();
    const result = tickBuffs(buffs, 1000);
    expect(result).toBe(buffs);
  });
});
