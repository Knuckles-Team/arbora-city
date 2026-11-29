// GAME-ANIMATIONS-WEAPON-T1004 — Test: Weapon reload
// T-1004: Play weapon reload

import { describe, it, expect } from 'vitest';
import { playWeaponReload, getReloadAnimation, isReloading } from '../../../src/game/animations/weapon/reload.js';
import { playAnimation, clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1004: playWeaponReload', () => {
  it('should play weapon reload animation', () => {
    clearAllStates();
    const result = playWeaponReload('char-1', 'smg');
    expect(result).toBe(true);
  });

  it('should register reload complete event', () => {
    clearAllStates();
    playWeaponReload('char-2', 'shotgun');
    // Event registered at 0.8 frame
  });
});

describe('T-1004: getReloadAnimation', () => {
  it('should return reload_<weaponName>', () => {
    const anim = getReloadAnimation('sniper');
    expect(anim).toBe('reload_sniper');
  });
});
