// spec: CITY-COMBAT-R010.6
// GAME-ANIMATIONS-WEAPON-T1006 — Test: Weapon holster
// T-1006: Play weapon holster

import { describe, it, expect } from 'vitest';
import { playWeaponHolster, getHolsterAnimation } from '../../../src/game/animations/weapon/holster.js';
import { clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1006: playWeaponHolster', () => {
  it('should play weapon holster animation', () => {
    clearAllStates();
    const result = playWeaponHolster('char-1', 'rifle');
    expect(result).toBe(true);
  });
});

describe('T-1006: getHolsterAnimation', () => {
  it('should return holster_<weaponName>', () => {
    const anim = getHolsterAnimation('smg');
    expect(anim).toBe('holster_smg');
  });
});
