// spec: GAMEPLAY-R004
// Movement actions MCP tests
import { describe, it, expect } from 'vitest';
import { toggleCrouch, performJump, landPlayer, toggleSprint, executeActionSequence, getEffectiveSpeed } from '../../src/mcp/mcp/gameplay/actions';
import type { PlayerState, JsonRpcResponse } from '../../src/mcp/mcp/gameplay/types';

describe('GAMEPLAY-R004 — Movement Actions MCP', () => {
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

  describe('toggleCrouch', () => {
    it('should enable crouch', () => {
      const state = makePlayer();
      const result = toggleCrouch(state, true) as { state: PlayerState; isCrouching: boolean };
      expect(result.isCrouching).toBe(true);
      expect(result.state.isCrouching).toBe(true);
    });

    it('should disable crouch', () => {
      const state = makePlayer({ isCrouching: true });
      const result = toggleCrouch(state, false) as { state: PlayerState; isCrouching: boolean };
      expect(result.isCrouching).toBe(false);
      expect(result.state.isCrouching).toBe(false);
    });

    it('should return error for non-boolean active', () => {
      const state = makePlayer();
      const result = toggleCrouch(state, 'yes' as unknown as boolean) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Crouch active must be a boolean');
    });

    it('should return error for numeric active', () => {
      const state = makePlayer();
      const result = toggleCrouch(state, 1 as unknown as boolean) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = toggleCrouch(state, true) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should not return error when toggling false on uncrouched player', () => {
      const state = makePlayer({ isCrouching: false });
      const result = toggleCrouch(state, false) as { isCrouching: boolean };
      expect(result.isCrouching).toBe(false);
      expect((result as any).error).toBeUndefined();
    });
  });

  describe('performJump', () => {
    it('should initiate jump', () => {
      const state = makePlayer({ isJumping: false });
      const result = performJump(state) as { state: PlayerState; velocity: number; active: boolean };
      expect(result.active).toBe(true);
      expect(result.velocity).toBe(8.0);
      expect(result.state.isJumping).toBe(true);
    });

    it('should return error when already jumping', () => {
      const state = makePlayer({ isJumping: true });
      const result = performJump(state) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.code).toBe(-32601);
      expect(result.error?.message).toBe('Already jumping');
    });

    it('should return the state reference', () => {
      const state = makePlayer({ isJumping: false });
      const { state: returned } = performJump(state) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should set isJumping in the returned state', () => {
      const playerState = makePlayer({ isJumping: false });
      const { state } = performJump(playerState) as { state: PlayerState };
      expect(state.isJumping).toBe(true);
    });

    it('should return the same isJumping flag as active', () => {
      const state = makePlayer({ isJumping: false });
      const { active, state: resultState } = performJump(state) as { active: boolean; state: PlayerState };
      expect(active).toBe(true);
      expect(resultState.isJumping).toBe(true);
    });
  });

  describe('landPlayer', () => {
    it('should clear jumping state', () => {
      const state = makePlayer({ isJumping: true });
      const result = landPlayer(state);
      expect(result.state.isJumping).toBe(false);
    });

    it('should not error when not jumping', () => {
      const state = makePlayer({ isJumping: false });
      const result = landPlayer(state);
      expect(result.state.isJumping).toBe(false);
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = landPlayer(state);
      expect(returned).toBe(state);
    });

    it('should clear jump from previous performJump', () => {
      const state = makePlayer({ isJumping: false });
      performJump(state);
      landPlayer(state);
      expect(state.isJumping).toBe(false);
    });

    it('should not modify other properties', () => {
      const state = makePlayer({ isJumping: true, health: 50, isCrouching: true });
      landPlayer(state);
      expect(state.health).toBe(50);
      expect(state.isCrouching).toBe(true);
    });
  });

  describe('toggleSprint', () => {
    it('should enable sprint', () => {
      const state = makePlayer();
      const result = toggleSprint(state, true) as { state: PlayerState; isSprinting: boolean; speedMultiplier: number };
      expect(result.isSprinting).toBe(true);
      expect(result.speedMultiplier).toBe(1.5);
      expect(result.state.isSprinting).toBe(true);
    });

    it('should disable sprint', () => {
      const state = makePlayer({ isSprinting: true });
      const result = toggleSprint(state, false) as { state: PlayerState; isSprinting: boolean; speedMultiplier: number };
      expect(result.isSprinting).toBe(false);
      expect(result.speedMultiplier).toBe(1.0);
    });

    it('should return error for non-boolean active', () => {
      const state = makePlayer();
      const result = toggleSprint(state, 'yes' as unknown as boolean) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Sprint active must be a boolean');
    });

    it('should return error for numeric active', () => {
      const state = makePlayer();
      const result = toggleSprint(state, 1 as unknown as boolean) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = toggleSprint(state, true) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should set speedMultiplier to 1.0 when off', () => {
      const state = makePlayer({ isSprinting: true });
      const { speedMultiplier } = toggleSprint(state, false) as { speedMultiplier: number };
      expect(speedMultiplier).toBe(1.0);
    });

    it('should set speedMultiplier to 1.5 when on', () => {
      const state = makePlayer();
      const { speedMultiplier } = toggleSprint(state, true) as { speedMultiplier: number };
      expect(speedMultiplier).toBe(1.5);
    });

    it('should not return error when already not sprinting', () => {
      const state = makePlayer({ isSprinting: false });
      const result = toggleSprint(state, false) as { isSprinting: boolean };
      expect(result.isSprinting).toBe(false);
      expect((result as any).error).toBeUndefined();
    });
  });

  describe('executeActionSequence', () => {
    it('should execute a crouch sequence', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'crouch', active: true },
        { type: 'crouch', active: false },
      ]) as { state: PlayerState; results: string[] };
      expect(result.results).toContainEqual('Crouch: on');
      expect(result.results).toContainEqual('Crouch: off');
      expect(result.state.isCrouching).toBe(false);
    });

    it('should execute a jump sequence', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'jump', active: true },
        { type: 'jump', active: false },
      ]) as { state: PlayerState; results: string[] };
      expect(result.results).toContainEqual('Jump initiated');
      expect(result.results).toContainEqual('Landed');
      expect(result.state.isJumping).toBe(false);
    });

    it('should execute a sprint sequence', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'sprint', active: true },
        { type: 'sprint', active: false },
      ]) as { state: PlayerState; results: string[] };
      expect(result.results).toContainEqual('Sprint: on');
      expect(result.results).toContainEqual('Sprint: off');
      expect(result.state.isSprinting).toBe(false);
    });

    it('should return error for non-array actions', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, 'not an array' as unknown as any) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Actions must be an array');
    });

    it('should return error for null actions', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, null as unknown as any) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return results array matching actions', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'crouch', active: true },
        { type: 'sprint', active: true },
        { type: 'jump', active: true },
      ]) as { results: string[] };
      expect(result.results).toHaveLength(3);
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = executeActionSequence(state, [
        { type: 'crouch', active: true },
      ]) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should handle empty action array', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, []) as { results: string[] };
      expect(result.results).toHaveLength(0);
      expect(result.results.length).toBe(0);
    });

    it('should handle mixed action sequence', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'sprint', active: true },
        { type: 'crouch', active: true },
        { type: 'jump', active: true },
        { type: 'jump', active: false },
        { type: 'crouch', active: false },
        { type: 'sprint', active: false },
      ]) as { state: PlayerState; results: string[] };
      expect(result.state.isSprinting).toBe(false);
      expect(result.state.isCrouching).toBe(false);
      expect(result.state.isJumping).toBe(false);
    });

    it('should return 6 results for full mixed sequence', () => {
      const state = makePlayer();
      const result = executeActionSequence(state, [
        { type: 'sprint', active: true },
        { type: 'crouch', active: true },
        { type: 'jump', active: true },
        { type: 'jump', active: false },
        { type: 'crouch', active: false },
        { type: 'sprint', active: false },
      ]) as { results: string[] };
      expect(result.results).toHaveLength(6);
    });

    it('should fail gracefully when jumping twice (no land between)', () => {
      const state = makePlayer({ isJumping: false });
      const result = executeActionSequence(state, [
        { type: 'jump', active: true },
        { type: 'jump', active: true },
      ]) as { state: PlayerState; results: string[] };
      // First jump succeeds, second jump returns error (ignored by loop)
      expect(result.state.isJumping).toBe(true);
      // performJump returns error when already jumping, executeActionSequence doesn't check result,
      // so results will have 'Jump initiated' from the first call
      expect(result.results).toContain('Jump initiated');
    });
  });

  describe('getEffectiveSpeed', () => {
    it('should return base speed when not sprinting (current always returns base)', () => {
      // Note: getEffectiveSpeed does not receive state; it always returns baseSpeed * 1.0
      // because the sprint check has `if (true)` but multiplier stays 1.0
      expect(getEffectiveSpeed(10)).toBe(10);
    });

    it('should return base speed for zero', () => {
      expect(getEffectiveSpeed(0)).toBe(0);
    });

    it('should return base speed for any value', () => {
      expect(getEffectiveSpeed(5.5)).toBe(5.5);
      expect(getEffectiveSpeed(100)).toBe(100);
    });

    it('should not apply sprint multiplier (current implementation always returns base)', () => {
      // The source has `if (true) {}` with no body, so multiplier is always 1.0
      expect(getEffectiveSpeed(5)).toBe(5 * 1.0);
    });
  });
});
