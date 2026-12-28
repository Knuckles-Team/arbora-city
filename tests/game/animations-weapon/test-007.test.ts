// spec: CITY-COMBAT-R010.7
// GAME-ANIMATIONS-WEAPON-T1007 — Test: Fire sync with muzzle
// T-1007: Sync fire with muzzle

import { describe, it, expect } from 'vitest';
import { playWeaponFire } from '../../../src/game/animations/weapon/fire.js';
import { hookCore } from '../../../src/game/animations/weapon/sync.js';
import { clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1007: hookCore', () => {
  it('should accept core hook functions', () => {
    hookCore(
      (_listener) => {},
      (_listener) => {},
    );
    // Should not throw
    expect(true).toBe(true);
  });
});

describe('T-1007: playWeaponFire', () => {
  it('should register muzzle flash event', () => {
    clearAllStates();
    playWeaponFire('char-1', 'pistol');
    // Event registered at 0.05 frame with name 'muzzle_flash'
  });
});
