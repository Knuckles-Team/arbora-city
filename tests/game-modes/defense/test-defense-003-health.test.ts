// GAME-MODES-DEFENSE — Base health tracking and damage
// spec: GAME-MODES-DEFENSE-R005
import { describe, it, expect, beforeEach } from 'vitest';
import {
  damageBase,
  getBaseHealth,
  getBaseHealthPercent,
  isBaseDestroyed,
  repairBase,
  getBaseState,
  resetBaseHealth,
} from '../../../src/modes/defense/health';
import { startDefenseMatch, resetDefense, getBase } from '../../../src/modes/defense/start';

describe('GAME-MODES-DEFENSE-R005 — Base health tracking and damage', () => {
  beforeEach(() => {
    resetDefense();
    startDefenseMatch({ baseHealth: 500 });
  });

  it('should return initial health equal to max health', () => {
    expect(getBaseHealth()).toBe(500);
    expect(getBaseHealthPercent()).toBe(100);
  });

  it('should damage the base and return destroyed false', () => {
    const result = damageBase(100);
    expect(result.destroyed).toBe(false);
    expect(getBaseHealth()).toBe(400);
  });

  it('should damage the base and return destroyed true when health reaches zero', () => {
    damageBase(500);
    const result = damageBase(50);
    expect(result.destroyed).toBe(true);
    expect(getBaseHealth()).toBe(0);
  });

  it('should clamp health to 0 and not go negative', () => {
    damageBase(400);
    damageBase(200);
    expect(getBaseHealth()).toBe(0);
  });

  it('should report base as not destroyed when health > 0', () => {
    damageBase(200);
    expect(isBaseDestroyed()).toBe(false);
  });

  it('should report base as destroyed when health reaches 0', () => {
    damageBase(500);
    expect(isBaseDestroyed()).toBe(true);
  });

  it('should repair base up to max health', () => {
    damageBase(300);
    expect(getBaseHealth()).toBe(200);
    repairBase(150);
    expect(getBaseHealth()).toBe(350);
  });

  it('should clamp repair to max health', () => {
    damageBase(100);
    repairBase(1000);
    expect(getBaseHealth()).toBe(500);
  });

  it('should return health percent correctly after damage', () => {
    damageBase(250);
    expect(getBaseHealthPercent()).toBe(50);
  });

  it('should return health percent 0 after base destruction', () => {
    damageBase(500);
    expect(getBaseHealthPercent()).toBe(0);
  });

  it('should return base state via getBaseState', () => {
    damageBase(100);
    const state = getBaseState();
    expect(state.currentHealth).toBe(400);
    expect(state.maxHealth).toBe(500);
  });

  it('should reset health to max via resetBaseHealth', () => {
    damageBase(300);
    expect(getBaseHealth()).toBe(200);
    resetBaseHealth();
    expect(getBaseHealth()).toBe(500);
  });

  it('should not report destroyed for partially damaged base', () => {
    damageBase(1);
    expect(isBaseDestroyed()).toBe(false);
  });
});
