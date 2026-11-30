// spec: GAME-ITEMS-AMMO-R001
import { describe, it, expect, beforeEach } from 'vitest';
import { defineAmmo, getAmmoDefinition, isAmmoCompatible, listAmmoTypes, getAmmoTypes, removeAmmoDefinition } from '../../src/items/ammo';

describe('GAME-ITEMS-AMMO-R001 — Define an ammo type', () => {
  beforeEach(() => {
    // Clear the ammo registry between tests
    for (const id of listAmmoTypes().map(a => a.id)) {
      removeAmmoDefinition(id);
    }
  });

  it('should register an ammo type with basic properties', () => {
    const def = defineAmmo('pistol_bullet', 'pistol', ['weapon_pistol'], 10);
    expect(def.id).toBe('pistol_bullet');
    expect(def.category).toBe('ammo');
    expect(def.ammoType).toBe('pistol');
    expect(def.compatibleWeapons).toEqual(['weapon_pistol']);
    expect(def.damagePerShot).toBe(10);
    expect(def.stackable).toBe(true);
    expect(def.stackSize).toBe(50);
    expect(def.rarity).toBe('common');
  });

  it('should use custom name and stack size', () => {
    const def = defineAmmo('smg_rounds', 'smg', ['weapon_smg'], 8, 'SMG Rounds', 30);
    expect(def.name).toBe('SMG Rounds');
    expect(def.stackSize).toBe(30);
    expect(def.description).toContain('smg');
  });

  it('should be retrievable by id', () => {
    defineAmmo('rifle_ammo', 'rifle', ['weapon_rifle'], 25);
    const found = getAmmoDefinition('rifle_ammo');
    expect(found).toBeDefined();
    expect(found?.id).toBe('rifle_ammo');
  });

  it('should return undefined for unregistered ammo', () => {
    const found = getAmmoDefinition('nonexistent_ammo');
    expect(found).toBeUndefined();
  });

  it('should report compatibility correctly', () => {
    defineAmmo('shotshell', 'shotgun', ['weapon_shotgun'], 15);
    expect(isAmmoCompatible('shotshell', 'weapon_shotgun')).toBe(true);
    expect(isAmmoCompatible('shotshell', 'weapon_rifle')).toBe(false);
  });

  it('should return false for unregistered ammo compatibility', () => {
    expect(isAmmoCompatible('unknown_ammo', 'weapon_pistol')).toBe(false);
  });

  it('should list all registered ammo types', () => {
    defineAmmo('ammo_a', 'pistol', ['weapon'], 5);
    defineAmmo('ammo_b', 'rifle', ['weapon'], 10);
    const types = listAmmoTypes();
    expect(types.length).toBe(2);
  });

  it('should get unique ammo types', () => {
    defineAmmo('a1', 'pistol', ['w'], 1);
    defineAmmo('a2', 'pistol', ['w'], 2);
    defineAmmo('a3', 'smg', ['w'], 3);
    const types = getAmmoTypes();
    expect(types).toContain('pistol');
    expect(types).toContain('smg');
    expect(types.length).toBe(2);
  });

  it('should remove a definition from the registry', () => {
    defineAmmo('to_remove', 'pistol', ['w'], 1);
    expect(getAmmoDefinition('to_remove')).toBeDefined();
    removeAmmoDefinition('to_remove');
    expect(getAmmoDefinition('to_remove')).toBeUndefined();
  });
});
