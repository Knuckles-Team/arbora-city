// spec: GAMEPLAY-R001
// Movement MCP tests
import { describe, it, expect, vi } from 'vitest';
import { createPlayerState, processMovement, rotateCamera, calculateMovementDelta } from '../../src/mcp/mcp/gameplay/movement';
import type { PlayerState, PlayerPosition, JsonRpcResponse } from '../../src/mcp/mcp/gameplay/types';

describe('GAMEPLAY-R001 — Movement MCP', () => {
  describe('createPlayerState', () => {
    it('should create a player with default position at origin', () => {
      const state = createPlayerState();
      expect(state.position.x).toBe(0);
      expect(state.position.y).toBe(0);
      expect(state.position.z).toBe(0);
      expect(state.position.yaw).toBe(0);
      expect(state.position.pitch).toBe(0);
    });

    it('should have default health of 100', () => {
      const state = createPlayerState();
      expect(state.health).toBe(100);
    });

    it('should have all movement flags false', () => {
      const state = createPlayerState();
      expect(state.isCrouching).toBe(false);
      expect(state.isJumping).toBe(false);
      expect(state.isSprinting).toBe(false);
    });

    it('should have default weapon and ammo', () => {
      const state = createPlayerState();
      expect(state.currentWeapon).toBe('default');
      expect(state.ammo).toBe(30);
    });
  });

  describe('processMovement', () => {
    it('should return error for null params', () => {
      const state = createPlayerState();
      const result = processMovement(state, null as unknown as object);
      expect((result as JsonRpcResponse).error).toBeDefined();
      expect((result as JsonRpcResponse).error?.code).toBe(-32602);
      expect((result as JsonRpcResponse).error?.message).toContain('Invalid movement parameters');
    });

    it('should return error for non-object params', () => {
      const state = createPlayerState();
      const result = processMovement(state, 'string' as unknown as object);
      expect((result as JsonRpcResponse).error).toBeDefined();
    });

    it('should move forward (w) in default direction (yaw=0)', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'w', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      // At yaw=0: forward = sin(0)*5*1 = 0 in x, cos(0)*5*1 = 5 in z
      expect((result as any).result.currentPosition.z).toBe(5);
      expect((result as any).result.currentPosition.x).toBe(0);
    });

    it('should move backward (s)', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 's', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      expect((result as any).result.currentPosition.z).toBe(-5);
      expect((result as any).result.currentPosition.x).toBe(0);
    });

    it('should move left (a)', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'a', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      // At yaw=0: left = cos(0)*5 = 5 in x, -sin(0)*5 = 0 in z
      expect((result as any).result.currentPosition.x).toBe(5);
      expect((result as any).result.currentPosition.z).toBe(0);
    });

    it('should move right (d)', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'd', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      // At yaw=0: right = -cos(0)*5 = -5 in x, sin(0)*5 = 0 in z
      expect((result as any).result.currentPosition.x).toBe(-5);
      expect((result as any).result.currentPosition.z).toBe(0);
    });

    it('should accept forward synonym for w', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'forward', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      expect((result as any).result.currentPosition.z).toBe(5);
    });

    it('should accept backward synonym for s', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'backward', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      expect((result as any).result.currentPosition.z).toBe(-5);
    });

    it('should accept left synonym for a', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'left', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      expect((result as any).result.currentPosition.x).toBe(5);
    });

    it('should accept right synonym for d', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'right', speed: 5, duration: 1 });
      expect((result as any).result.success).toBe(true);
      expect((result as any).result.currentPosition.x).toBe(-5);
    });

    it('should return error for unknown direction', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'north', speed: 5, duration: 1 });
      expect((result as JsonRpcResponse).error).toBeDefined();
      expect((result as JsonRpcResponse).error?.message).toContain('Unknown direction: north');
    });

    it('should cap speed at MAX_SPEED (20)', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'w', speed: 100, duration: 1 });
      // Speed capped at 20: forward by 20
      expect((result as any).result.speed).toBe(20);
      expect((result as any).result.currentPosition.z).toBe(20);
    });

    it('should default speed to 5 when not provided', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'w' });
      expect((result as any).result.speed).toBe(5);
    });

    it('should default duration to 1 when not provided', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'w', speed: 5 });
      expect((result as any).result.duration).toBe(1);
    });

    it('should return previous and current position', () => {
      const state = createPlayerState();
      const result = processMovement(state, { direction: 'w', speed: 5, duration: 1 });
      const r = result as any;
      expect(r.result.previousPosition.x).toBe(0);
      expect(r.result.previousPosition.z).toBe(0);
      expect(r.result.currentPosition.x).toBe(0);
      expect(r.result.currentPosition.z).toBe(5);
    });

    it('should accumulate position across multiple moves', () => {
      const state = createPlayerState();
      processMovement(state, { direction: 'w', speed: 5, duration: 1 });
      processMovement(state, { direction: 'w', speed: 5, duration: 1 });
      // Two forward moves: z = 5 + 5 = 10
      expect(state.position.z).toBe(10);
    });

    it('should rotate yaw and then move in new direction', () => {
      const state = createPlayerState();
      rotateCamera(state, Math.PI / 2, 0); // yaw = 90 degrees
      const result = processMovement(state, { direction: 'w', speed: 5, duration: 1 });
      // At yaw=pi/2: forward x = sin(pi/2)*5 = 5, z = cos(pi/2)*5 = 0
      expect((result as any).result.currentPosition.x).toBeCloseTo(5);
      expect((result as any).result.currentPosition.z).toBeCloseTo(0);
    });
  });

  describe('rotateCamera', () => {
    it('should update yaw', () => {
      const state = createPlayerState();
      rotateCamera(state, Math.PI, 0);
      // PI added to yaw 0 = PI, not 2*PI
      expect(state.position.yaw).toBeCloseTo(Math.PI, 10);
    });

    it('should clamp pitch to valid range', () => {
      const state = createPlayerState();
      rotateCamera(state, 0, Math.PI); // pitch would go to PI, clamped to PI/2
      expect(state.position.pitch).toBe(Math.PI / 2);
    });

    it('should clamp pitch downward', () => {
      const state = { ...createPlayerState(), position: { ...createPlayerState().position, pitch: 0 } };
      rotateCamera(state, 0, -Math.PI); // pitch would go to -PI, clamped to -PI/2
      expect(state.position.pitch).toBe(-Math.PI / 2);
    });

    it('should allow pitch in valid range without clamping', () => {
      const state = { ...createPlayerState(), position: { ...createPlayerState().position, pitch: 0 } };
      rotateCamera(state, 0, Math.PI / 4);
      expect(state.position.pitch).toBeCloseTo(Math.PI / 4);
    });

    it('should return the state object', () => {
      const state = createPlayerState();
      const result = rotateCamera(state, 0.1, 0.1);
      expect(result).toBe(state);
    });
  });

  describe('calculateMovementDelta', () => {
    it('should return zero for unknown direction', () => {
      const result = calculateMovementDelta('north', 5, 1, 0);
      expect(result.x).toBe(0);
      expect(result.z).toBe(0);
    });

    it('should cap speed at MAX_SPEED', () => {
      const result = calculateMovementDelta('w', 100, 1, 0);
      // Speed capped at 20
      expect(result.x).toBe(0);
      expect(result.z).toBe(20);
    });

    it('should calculate correct forward delta with yaw=0', () => {
      const result = calculateMovementDelta('w', 5, 1, 0);
      expect(result.x).toBe(0); // sin(0)*5*1
      expect(result.z).toBe(5);  // cos(0)*5*1
    });

    it('should calculate correct backward delta with yaw=0', () => {
      const result = calculateMovementDelta('s', 5, 1, 0);
      expect(result.x).toBeCloseTo(0, 10);  // -Math.sin(0) = -0, check closeness not exact
      expect(result.z).toBe(-5);
    });

    it('should calculate correct left delta with yaw=0', () => {
      const result = calculateMovementDelta('a', 5, 1, 0);
      expect(result.x).toBeCloseTo(5, 10);  // cos(0)*5*1
      expect(result.z).toBeCloseTo(0, 10);  // -sin(0)*5*1 = -0, check closeness not exact
    });

    it('should calculate correct right delta with yaw=0', () => {
      const result = calculateMovementDelta('d', 5, 1, 0);
      expect(result.x).toBeCloseTo(-5, 10); // -cos(0)*5*1
      expect(result.z).toBeCloseTo(0, 10);  // sin(0)*5*1 = -0, check closeness not exact
    });

    it('should calculate forward with 90 degree yaw', () => {
      const result = calculateMovementDelta('w', 5, 1, Math.PI / 2);
      expect(result.x).toBeCloseTo(5); // sin(pi/2)*5*1
      expect(result.z).toBeCloseTo(0); // cos(pi/2)*5*1
    });

    it('should handle duration scaling', () => {
      const result1 = calculateMovementDelta('w', 5, 1, 0);
      const result2 = calculateMovementDelta('w', 5, 2, 0);
      expect(result2.x).toBe(result1.x * 2);
      expect(result2.z).toBe(result1.z * 2);
    });

    it('should accept forward synonym', () => {
      const result = calculateMovementDelta('forward', 5, 1, 0);
      expect(result.z).toBe(5);
    });

    it('should accept backward synonym', () => {
      const result = calculateMovementDelta('backward', 5, 1, 0);
      expect(result.z).toBe(-5);
    });

    it('should accept left synonym', () => {
      const result = calculateMovementDelta('left', 5, 1, 0);
      expect(result.x).toBe(5);
    });

    it('should accept right synonym', () => {
      const result = calculateMovementDelta('right', 5, 1, 0);
      expect(result.x).toBe(-5);
    });
  });
});
