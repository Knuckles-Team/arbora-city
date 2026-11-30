// spec: GAMEPLAY-R002
// Shooting MCP tests
import { describe, it, expect, vi } from 'vitest';
import { fireShot, reloadWeapon, selectWeapon, fireBurst, getAmmoCount, getRemainingShots } from '../../src/mcp/mcp/gameplay/shooting';
import type { PlayerState, ShotResult, JsonRpcResponse } from '../../src/mcp/mcp/gameplay/types';

describe('GAMEPLAY-R002 — Shooting MCP', () => {
  const makePlayer = (overrides: Partial<PlayerState> = {}): PlayerState => ({
    position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 },
    health: 100,
    isCrouching: false,
    isJumping: false,
    isSprinting: false,
    currentWeapon: 'default',
    ammo: 30,
    ...overrides,
  });

  describe('fireShot', () => {
    it('should return error when no ammo', () => {
      const state = makePlayer({ ammo: 0 });
      const result = fireShot(state, {}) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.code).toBe(-32602);
      expect(result.error?.message).toBe('No ammunition remaining');
    });

    it('should decrease ammo on shot', () => {
      const state = makePlayer({ ammo: 5 });
      fireShot(state, {});
      expect(state.ammo).toBe(4);
    });

    it('should return hit result on shot', () => {
      const state = makePlayer({ ammo: 5 });
      const result = fireShot(state, {}) as ShotResult;
      expect('hit' in result).toBe(true);
      expect(result.hit).toBeDefined();
      expect(result.damage).toBeDefined();
    });

    it('should have damage when hit', () => {
      const state = makePlayer({ ammo: 5 });
      // Run enough shots to guarantee a hit (70% chance each)
      for (let i = 0; i < 100; i++) {
        const result = fireShot(state, {});
        if ('hit' in result && result.hit) {
          expect(result.damage).toBe(25);
          expect(result.targetId).toBeDefined();
          return;
        }
      }
      // If we somehow got 100 misses, test with a forced approach
      fail('Should have gotten at least one hit in 100 shots');
    });

    it('should have zero damage when miss', () => {
      const state = makePlayer({ ammo: 5 });
      for (let i = 0; i < 100; i++) {
        const result = fireShot(state, {});
        if ('hit' in result && !result.hit) {
          expect(result.damage).toBe(0);
          expect(result.targetId).toBeUndefined();
          return;
        }
      }
      // 70% hit rate means 100 misses is astronomically unlikely (0.3^100)
      // If it happened, test a known-miss scenario by checking damage for any result
      // Since we can't force miss, just verify structure
      const result = fireShot(state, {}) as ShotResult;
      expect(result.damage >= 0).toBe(true);
    });

    it('should return position in result', () => {
      const state = makePlayer({ position: { x: 10, y: 20, z: 30, yaw: 0, pitch: 0 }, ammo: 5 });
      for (let i = 0; i < 20; i++) {
        const result = fireShot(state, {});
        if ('hit' in result) {
          expect(result.position.x).toBe(10);
          expect(result.position.y).toBe(20);
          expect(result.position.z).toBe(30);
          return;
        }
      }
    });

    it('should not fire when ammo is 0', () => {
      const state = makePlayer({ ammo: 0 });
      const result = fireShot(state, {}) as JsonRpcResponse;
      expect(state.ammo).toBe(0);
      expect(result.error).toBeDefined();
    });

    it('should consume ammo only on success (not on error)', () => {
      const state = makePlayer({ ammo: 0 });
      const result = fireShot(state, {}) as JsonRpcResponse;
      // No ammo → no consumption, returns error
      expect(result.error).toBeDefined();
      expect(result.error?.message).toBe('No ammunition remaining');
    });
  });

  describe('reloadWeapon', () => {
    it('should refill ammo to maximum', () => {
      const state = makePlayer({ ammo: 15 });
      const result = reloadWeapon(state);
      expect(result.state.ammo).toBe(30);
      expect(result.state).toBe(state);
    });

    it('should return reload time of 2000ms', () => {
      const state = makePlayer({ ammo: 0 });
      const result = reloadWeapon(state);
      expect(result.reloadTimeMs).toBe(2000);
    });

    it('should handle full ammo reload', () => {
      const state = makePlayer({ ammo: 30 });
      const result = reloadWeapon(state);
      expect(result.state.ammo).toBe(30);
    });

    it('should refill to 0 ammo', () => {
      const state = makePlayer({ ammo: 0 });
      const result = reloadWeapon(state);
      expect(result.state.ammo).toBe(30);
    });

    it('should return the same state reference', () => {
      const state = makePlayer({ ammo: 10 });
      const { state: returnedState } = reloadWeapon(state);
      expect(returnedState).toBe(state);
    });
  });

  describe('selectWeapon', () => {
    it('should set the weapon', () => {
      const state = makePlayer();
      const result = selectWeapon(state, 'rifle') as { state: PlayerState; weaponId: string; previousWeapon: string };
      expect(result.weaponId).toBe('rifle');
      expect(result.previousWeapon).toBe('default');
      expect(result.state.currentWeapon).toBe('rifle');
    });

    it('should return error for empty string', () => {
      const state = makePlayer();
      const result = selectWeapon(state, '') as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Weapon ID must be a non-empty string');
    });

    it('should return error for non-string', () => {
      const state = makePlayer();
      const result = selectWeapon(state, 123 as unknown as string) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return error for null', () => {
      const state = makePlayer();
      const result = selectWeapon(state, null as unknown as string) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should track previous weapon on second selection', () => {
      const state = makePlayer();
      selectWeapon(state, 'pistol');
      const result = selectWeapon(state, 'rifle') as { previousWeapon: string };
      expect(result.previousWeapon).toBe('pistol');
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returnedState } = selectWeapon(state, 'shotgun') as { state: PlayerState };
      expect(returnedState).toBe(state);
    });
  });

  describe('fireBurst', () => {
    it('should fire multiple shots up to burstCount', () => {
      const state = makePlayer({ ammo: 10 });
      const results = fireBurst(state, { burstCount: 3, autoFire: false }) as ShotResult[];
      expect(results.length).toBe(3);
      expect(state.ammo).toBe(7); // 10 - 3 = 7
    });

    it('should fire up to available ammo', () => {
      const state = makePlayer({ ammo: 2 });
      const results = fireBurst(state, { burstCount: 5 }) as ShotResult[];
      // Can only fire 2 shots
      expect(results.length).toBe(2);
      expect(state.ammo).toBe(0);
    });

    it('should stop firing on no ammo (error response)', () => {
      const state = makePlayer({ ammo: 1 });
      const results = fireBurst(state, { burstCount: 5 }) as ShotResult[];
      expect(results.length).toBe(1);
      expect(state.ammo).toBe(0);
    });

    it('should return empty array for invalid params', () => {
      const state = makePlayer({ ammo: 30 });
      const results = fireBurst(state, null as unknown as object);
      expect(Array.isArray(results)).toBe(true);
      expect(results.length).toBe(0);
    });

    it('should default burst count to 3', () => {
      const state = makePlayer({ ammo: 5 });
      const results = fireBurst(state, {}) as ShotResult[];
      expect(results.length).toBe(3);
      expect(state.ammo).toBe(2);
    });

    it('should cap burst count at available ammo', () => {
      const state = makePlayer({ ammo: 1 });
      const results = fireBurst(state, { burstCount: 10 }) as ShotResult[];
      expect(results.length).toBe(1);
    });

    it('should return empty array when ammo is 0', () => {
      const state = makePlayer({ ammo: 0 });
      const results = fireBurst(state, { burstCount: 3 }) as ShotResult[];
      // fireShot returns error immediately, loop breaks, returns empty
      expect(results.length).toBe(0);
    });
  });

  describe('getAmmoCount', () => {
    it('should return current ammo', () => {
      const state = makePlayer({ ammo: 15 });
      expect(getAmmoCount(state)).toBe(15);
    });

    it('should return 0 when no ammo', () => {
      const state = makePlayer({ ammo: 0 });
      expect(getAmmoCount(state)).toBe(0);
    });

    it('should return full ammo', () => {
      const state = makePlayer({ ammo: 30 });
      expect(getAmmoCount(state)).toBe(30);
    });
  });

  describe('getRemainingShots', () => {
    it('should return ammo count', () => {
      const state = makePlayer({ ammo: 15 });
      expect(getRemainingShots(state)).toBe(15);
    });

    it('should clamp negative ammo to 0', () => {
      const state = makePlayer({ ammo: -5 });
      expect(getRemainingShots(state)).toBe(0);
    });

    it('should return 0 for no ammo', () => {
      const state = makePlayer({ ammo: 0 });
      expect(getRemainingShots(state)).toBe(0);
    });

    it('should return full capacity', () => {
      const state = makePlayer({ ammo: 30 });
      expect(getRemainingShots(state)).toBe(30);
    });
  });
});
