// GAME-ANIMATIONS-WEAPON-T1003 — Test: Weapon fire
// T-1003: Play weapon fire

import { describe, it, expect } from 'vitest';
import { playWeaponFire, isFiring } from '../../src/animations/weapon/fire.ts';
import { playAnimation, clearAllStates } from '../../src/animations/core/index.ts';

describe('T-1003: playWeaponFire', () => {
  it('should play weapon fire animation', () => {
    clearAllStates();
    const result = playWeaponFire('char-1', 'pistol');
    expect(result).toBe(true);
  });

  it('should return false for empty weapon', () => {
    clearAllStates();
    const result = playWeaponFire('char-2', '');
    expect(result).toBe(false);
  });
});
