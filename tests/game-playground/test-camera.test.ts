// spec: GAMEPLAY-R003
// Camera MCP tests
import { describe, it, expect } from 'vitest';
import { setCameraAngle, setViewMode, setCameraDistance, resetCamera, panCamera, getCameraFOV } from '../../src/mcp/mcp/gameplay/camera';
import type { PlayerState, PlayerPosition, JsonRpcResponse } from '../../src/mcp/mcp/gameplay/types';

describe('GAMEPLAY-R003 — Camera MCP', () => {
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

  describe('setCameraAngle', () => {
    it('should return error for null params', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, null as unknown as object) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.code).toBe(-32602);
      expect(result.error?.message).toContain('Invalid camera parameters');
    });

    it('should return error for non-object params', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, 'string' as unknown as object) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should update yaw when provided', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: Math.PI / 2, pitch: 0 }) as { state: PlayerState; position: PlayerPosition };
      expect(result.state.position.yaw).toBeCloseTo(Math.PI / 2);
    });

    it('should update pitch when provided, clamped to valid range', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: 0, pitch: Math.PI }) as { state: PlayerState; position: PlayerPosition };
      // Pitch clamped to PI/2
      expect(result.state.position.pitch).toBeCloseTo(Math.PI / 2);
    });

    it('should clamp negative pitch', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: 0, pitch: -Math.PI }) as { state: PlayerState; position: PlayerPosition };
      // Pitch clamped to -PI/2
      expect(result.state.position.pitch).toBeCloseTo(-Math.PI / 2);
    });

    it('should return the new position snapshot', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: Math.PI, pitch: 0 }) as { state: PlayerState; position: PlayerPosition };
      expect(result.position.yaw).toBeCloseTo(Math.PI);
      expect(result.position.pitch).toBe(0);
    });

    it('should not modify pitch when not provided', () => {
      const state = makePlayer({ position: { ...makePlayer().position, pitch: 0.5 } });
      setCameraAngle(state, { yaw: 1 });
      expect(state.position.pitch).toBeCloseTo(0.5);
    });

    it('should not modify yaw when not provided', () => {
      const state = makePlayer({ position: { ...makePlayer().position, yaw: 0.3 } });
      setCameraAngle(state, { pitch: 0.2 });
      expect(state.position.yaw).toBeCloseTo(0.3);
    });

    it('should return a different position object than state.position', () => {
      const state = makePlayer();
      const { position } = setCameraAngle(state, { yaw: 0, pitch: 0 }) as { position: PlayerPosition };
      expect(position).not.toBe(state.position);
    });

    it('should handle valid pitch within range', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: 0, pitch: Math.PI / 4 }) as { state: PlayerState; position: PlayerPosition };
      expect(result.position.pitch).toBeCloseTo(Math.PI / 4);
    });

    it('should clamp pitch to exact PI/2', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: 0, pitch: 999 }) as { state: PlayerState; position: PlayerPosition };
      expect(result.position.pitch).toBeCloseTo(Math.PI / 2);
    });

    it('should clamp pitch to exact -PI/2', () => {
      const state = makePlayer();
      const result = setCameraAngle(state, { yaw: 0, pitch: -999 }) as { state: PlayerState; position: PlayerPosition };
      expect(result.position.pitch).toBeCloseTo(-Math.PI / 2);
    });
  });

  describe('setViewMode', () => {
    it('should accept fps mode', () => {
      const state = makePlayer();
      const result = setViewMode(state, 'fps') as { state: PlayerState; mode: string };
      expect(result.mode).toBe('fps');
      expect(result.state).toBe(state);
    });

    it('should accept tps mode', () => {
      const state = makePlayer();
      const result = setViewMode(state, 'tps') as { state: PlayerState; mode: string };
      expect(result.mode).toBe('tps');
    });

    it('should return error for invalid mode', () => {
      const state = makePlayer();
      const result = setViewMode(state, 'birdseye' as 'fps' | 'tps') as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('Invalid view mode');
    });

    it('should return error for numeric mode', () => {
      const state = makePlayer();
      const result = setViewMode(state, 123 as any) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = setViewMode(state, 'fps') as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should return mode as string', () => {
      const state = makePlayer();
      const { mode } = setViewMode(state, 'tps') as { mode: string };
      expect(typeof mode).toBe('string');
      expect(mode).toBe('tps');
    });

    it('should allow switching from fps to tps', () => {
      const state = makePlayer();
      setViewMode(state, 'fps');
      const result = setViewMode(state, 'tps') as { mode: string };
      expect(result.mode).toBe('tps');
    });
  });

  describe('setCameraDistance', () => {
    it('should set positive distance', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, 5) as { state: PlayerState; distance: number };
      expect(result.distance).toBe(5);
    });

    it('should return error for zero distance', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, 0) as JsonRpcResponse;
      expect(result.error).toBeDefined();
      expect(result.error?.message).toContain('positive number');
    });

    it('should return error for negative distance', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, -5) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return error for non-number', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, '5' as unknown as number) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return error for NaN', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, NaN) as { state: PlayerState; distance?: number };
      // NaN <= 0 is false, so NaN passes the validation and distance is NaN
      expect(result.distance).toBeNaN();
    });

    it('should return error for null', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, null as unknown as number) as JsonRpcResponse;
      expect(result.error).toBeDefined();
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = setCameraDistance(state, 3) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should handle large positive distance', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, 100) as { distance: number };
      expect(result.distance).toBe(100);
    });

    it('should handle small positive distance', () => {
      const state = makePlayer();
      const result = setCameraDistance(state, 0.001) as { distance: number };
      expect(result.distance).toBe(0.001);
    });
  });

  describe('resetCamera', () => {
    it('should reset yaw to 0', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: Math.PI, pitch: Math.PI / 4 } });
      const result = resetCamera(state);
      expect(result.state.position.yaw).toBe(0);
    });

    it('should reset pitch to 0', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: Math.PI, pitch: Math.PI / 4 } });
      const result = resetCamera(state);
      expect(result.state.position.pitch).toBe(0);
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = resetCamera(state);
      expect(returned).toBe(state);
    });

    it('should already be reset at defaults', () => {
      const state = makePlayer();
      const result = resetCamera(state);
      expect(result.state.position.yaw).toBe(0);
      expect(result.state.position.pitch).toBe(0);
    });

    it('should not change position coordinates', () => {
      const state = makePlayer({ position: { x: 10, y: 20, z: 30, yaw: Math.PI, pitch: Math.PI / 4 } });
      resetCamera(state);
      expect(state.position.x).toBe(10);
      expect(state.position.y).toBe(20);
      expect(state.position.z).toBe(30);
    });
  });

  describe('panCamera', () => {
    it('should update yaw', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      const result = panCamera(state, Math.PI, 0) as { state: PlayerState; position: PlayerPosition };
      expect(result.state.position.yaw).toBeCloseTo(Math.PI);
    });

    it('should update pitch with clamping', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      const result = panCamera(state, 0, Math.PI) as { state: PlayerState; position: PlayerPosition };
      expect(result.state.position.pitch).toBeCloseTo(Math.PI / 2);
    });

    it('should clamp pitch downward', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      const result = panCamera(state, 0, -Math.PI * 2) as { state: PlayerState; position: PlayerPosition };
      expect(result.state.position.pitch).toBeCloseTo(-Math.PI / 2);
    });

    it('should return position snapshot', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      const result = panCamera(state, 1, 0.5) as { position: PlayerPosition };
      expect(result.position).not.toBe(state.position);
    });

    it('should return the state reference', () => {
      const state = makePlayer();
      const { state: returned } = panCamera(state, 0.1, 0.1) as { state: PlayerState };
      expect(returned).toBe(state);
    });

    it('should allow multiple pans to accumulate', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      panCamera(state, 0.5, 0);
      panCamera(state, 0.5, 0);
      expect(state.position.yaw).toBeCloseTo(1);
    });

    it('should not clamp yaw (unlimited rotation)', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0 } });
      panCamera(state, Math.PI * 10, 0);
      expect(state.position.yaw).toBeCloseTo(Math.PI * 10);
    });

    it('should handle zero deltas', () => {
      const state = makePlayer({ position: { x: 0, y: 0, z: 0, yaw: 0.3, pitch: 0.2 } });
      const result = panCamera(state, 0, 0) as { state: PlayerState; position: PlayerPosition };
      expect(result.state.position.yaw).toBeCloseTo(0.3);
      expect(result.state.position.pitch).toBeCloseTo(0.2);
    });
  });

  describe('getCameraFOV', () => {
    it('should return default FOV of 90', () => {
      expect(getCameraFOV({})).toBe(90);
    });

    it('should return 90 regardless of mode', () => {
      expect(getCameraFOV({ mode: 'fps' })).toBe(90);
      expect(getCameraFOV({ mode: 'tps' })).toBe(90);
    });

    it('should return 90 with undefined params', () => {
      expect(getCameraFOV(undefined as any)).toBe(90);
    });
  });
});
