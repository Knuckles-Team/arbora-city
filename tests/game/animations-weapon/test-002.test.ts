// spec: CITY-COMBAT-R010.2
// GAME-ANIMATIONS-WEAPON-T1002 — Test: Weapon draw
// T-1002: Play weapon draw

import { describe, it, expect } from 'vitest';
import { playWeaponDraw, getDrawAnimation } from '../../../src/game/animations/weapon/draw.js';
import { clearAllStates } from '../../../src/game/animations/core/index.js';

describe('T-1002: playWeaponDraw', () => {
  it('should play weapon draw animation', () => {
    clearAllStates();
    const result = playWeaponDraw('char-1', 'pistol');
    expect(result).toBe(true);
  });

  it('should return false for empty weapon', () => {
    clearAllStates();
    const result = playWeaponDraw('char-2', '');
    expect(result).toBe(false);
  });
});

describe('T-1002: getDrawAnimation', () => {
  it('should return draw_<weaponName>', () => {
    const anim = getDrawAnimation('rifle');
    expect(anim).toBe('draw_rifle');
  });
});
