// GAME-MODES-DEFENSE — Turret deployment and management
// spec: GAME-MODES-DEFENSE-R004
import { describe, it, expect, beforeEach } from 'vitest';
import {
  deployTurret,
  getDeployedTurrets,
  getTurretCount,
  canDeployAt,
  getTurret,
  damageTurret,
  clearTurrets,
} from '../../../src/modes/defense/turret';

describe('GAME-MODES-DEFENSE-R004 — Turret deployment and management', () => {
  beforeEach(() => {
    clearTurrets();
  });

  it('should deploy a turret with valid credits', () => {
    const result = deployTurret({ x: 10, y: 0, z: 10 }, 100, 200);
    expect(result.success).toBe(true);
    expect(result.turret).toBeDefined();
    expect(result.remainingCredits).toBe(100);
  });

  it('should not deploy a turret when credits are insufficient', () => {
    const result = deployTurret({ x: 10, y: 0, z: 10 }, 200, 100);
    expect(result.success).toBe(false);
    expect(result.remainingCredits).toBe(100);
    expect(result.turret).toBeUndefined();
  });

  it('should assign a unique turret ID', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    deployTurret({ x: 20, y: 0, z: 20 }, 100, 500);
    const turrets = getDeployedTurrets();
    expect(turrets[0].id).toBe('turret-1');
    expect(turrets[1].id).toBe('turret-2');
  });

  it('should set default turret stats', () => {
    const result = deployTurret({ x: 5, y: 0, z: 5 }, 100, 500);
    const turret = result.turret!;
    expect(turret.health).toBe(100);
    expect(turret.damage).toBe(25);
    expect(turret.range).toBe(50);
    expect(turret.active).toBe(true);
  });

  it('should return active turrets via getDeployedTurrets', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    deployTurret({ x: 30, y: 0, z: 30 }, 100, 500);
    expect(getDeployedTurrets()).toHaveLength(2);
  });

  it('should filter out inactive turrets', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    damageTurret('turret-1', 100);
    expect(getDeployedTurrets()).toHaveLength(0);
  });

  it('should report correct turret count', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    deployTurret({ x: 20, y: 0, z: 20 }, 100, 500);
    expect(getTurretCount()).toBe(2);
  });

  it('should allow deployment at separate positions', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    expect(canDeployAt({ x: 50, y: 0, z: 50 })).toBe(true);
  });

  it('should prevent deployment too close to existing turret', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    expect(canDeployAt({ x: 5, y: 0, z: 5 })).toBe(false);
    expect(canDeployAt({ x: 0, y: 0, z: 0 })).toBe(false);
  });

  it('should allow deployment exactly 10 units away', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    // distance = 10, should be allowed (only < 10 is blocked)
    expect(canDeployAt({ x: 10, y: 0, z: 0 })).toBe(true);
  });

  it('should get a turret by ID', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    const turret = getTurret('turret-1');
    expect(turret).toBeDefined();
    expect(turret?.position.x).toBe(0);
  });

  it('should return undefined for non-existent turret', () => {
    expect(getTurret('turret-999')).toBeUndefined();
  });

  it('should damage a turret and return destroyed false', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    const result = damageTurret('turret-1', 30);
    expect(result.destroyed).toBe(false);
  });

  it('should damage a turret and activate when destroyed', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    const result = damageTurret('turret-1', 100);
    expect(result.destroyed).toBe(true);
    expect(getDeployedTurrets()).toHaveLength(0);
  });

  it('should not destroy a turret when health remains positive', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    damageTurret('turret-1', 50);
    expect(getTurret('turret-1')?.health).toBe(50);
    expect(getTurret('turret-1')?.active).toBe(true);
  });

  it('should return destroyed false for non-existent turret', () => {
    const result = damageTurret('turret-999', 10);
    expect(result.destroyed).toBe(false);
  });

  it('should clear all turrets', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    deployTurret({ x: 20, y: 0, z: 20 }, 100, 500);
    clearTurrets();
    expect(getTurretCount()).toBe(0);
    expect(getDeployedTurrets()).toHaveLength(0);
  });

  it('should reset turret ID counter after clear', () => {
    deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    clearTurrets();
    const result = deployTurret({ x: 0, y: 0, z: 0 }, 100, 500);
    expect(result.turret?.id).toBe('turret-1');
  });
});
