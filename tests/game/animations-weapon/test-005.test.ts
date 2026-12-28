// spec: CITY-COMBAT-R010.5
// GAME-ANIMATIONS-WEAPON-T1005 — Test: Weapon ready
// T-1005: Play weapon ready

import { describe, it, expect } from 'vitest';
import { playWeaponReady, getReadyAnimation } from '../../../src/game/animations/weapon/ready.js';
import { clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1005: playWeaponReady', () => {
  it('should play weapon ready animation', () => {
    clearAllStates();
    const result = playWeaponReady('char-1', 'rifle');
    expect(result).toBe(true);
  });
});

describe('T-1005: getReadyAnimation', () => {
  it('should return ready_<weaponName>', () => {
    const anim = getReadyAnimation('pistol');
    expect(anim).toBe('ready_pistol');
  });
});
