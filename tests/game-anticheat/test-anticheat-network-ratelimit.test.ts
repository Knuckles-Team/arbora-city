// spec: GAME-ANTICHEAT-NETWORK-R002
// Network rate limiting tests
import { describe, it, expect } from 'vitest';
import {
  checkRateLimit,
  updateRateLimit,
  resetRateLimit,
  getCurrentRate,
  createRateLimitWindow,
  MIN_WINDOW_MS,
} from '../../src/anticheat/network';
import type { NetworkPacket } from '../../src/anticheat/network';

describe('GAME-ANTICHEAT-NETWORK-R002 — Rate limiting', () => {
  const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
    playerId: 'player-1',
    tick: 100,
    type: 'move',
    payload: Buffer.from('test'),
    timestamp: 1000,
    sequenceNumber: 1,
    ...overrides,
  });

  describe('createRateLimitWindow', () => {
    it('should create a new rate limit window', () => {
      const window = createRateLimitWindow();
      expect(window.timestamps).toEqual([]);
      expect(window.windowStart).toBe(0);
      expect(window.windowEnd).toBe(0);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow first packet', () => {
      const state: Record<string, any> = {};
      const result = checkRateLimit(makePacket(), state);
      expect(result.allowed).toBe(true);
      expect(result.currentRate).toBe(1);
      expect(result.maxRate).toBe(30);
      expect(result.windowMs).toBe(1000);
    });

    it('should allow packets within rate limit', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 10; i++) {
        const result = checkRateLimit(makePacket({ timestamp: 1000 + i * 50 }), state);
        expect(result.allowed).toBe(true);
      }
    });

    it('should reject packets exceeding rate limit', () => {
      const state: Record<string, any> = {};
      // Fill up to limit (default 30 per second)
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000 + i * 10 }), state);
      }
      // Next should be rejected
      const result = checkRateLimit(makePacket({ timestamp: 1000 + 31 * 10 }), state);
      expect(result.allowed).toBe(false);
    });

    it('should allow after window slides', () => {
      const state: Record<string, any> = {};
      // Fill window
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000 + i * 10 }), state);
      }
      // After window slides, old entries should be pruned
      const result = checkRateLimit(makePacket({ timestamp: 5000 }), state);
      // At t=5000, window starts at 4000. Entries at 1000-1000+290 are pruned
      // Only the one at 5000 is counted
      expect(result.allowed).toBe(true);
    });

    it('should track per-player rate limits', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ playerId: 'player-1', timestamp: 1000 + i * 10 }), state);
      }
      // player-2 should still be allowed
      const result = checkRateLimit(makePacket({ playerId: 'player-2', timestamp: 1000 }), state);
      expect(result.allowed).toBe(true);
    });

    it('should use custom config', () => {
      const state: Record<string, any> = {};
      const result = checkRateLimit(makePacket({ timestamp: 1000 }), state, {
        maxPacketsPerSecond: 5,
        windowDurationMs: 500,
      });
      expect(result.maxRate).toBe(5);
      expect(result.windowMs).toBe(500);
    });

    it('should update timestamps in the window', () => {
      const state: Record<string, any> = {};
      checkRateLimit(makePacket({ timestamp: 1000 }), state);
      const window = state['player-1'];
      expect(window.timestamps).toContain(1000);
    });
  });

  describe('updateRateLimit', () => {
    it('should not remove timestamp for allowed packets', () => {
      const state: Record<string, any> = {};
      checkRateLimit(makePacket(), state);
      updateRateLimit(makePacket(), state, true);
      expect(state['player-1'].timestamps.length).toBe(1);
    });

    it('should remove timestamp for disallowed packets', () => {
      const state: Record<string, any> = {};
      checkRateLimit(makePacket({ timestamp: 1000 }), state);
      updateRateLimit(makePacket({ timestamp: 1000 }), state, false);
      // Should have one less timestamp
      expect(state['player-1'].timestamps.length).toBe(0);
    });

    it('should handle unknown player silently', () => {
      const state: Record<string, any> = {};
      expect(() => updateRateLimit(makePacket({ playerId: 'unknown' }), state, false)).not.toThrow();
    });
  });

  describe('resetRateLimit', () => {
    it('should clear rate limit state for a player', () => {
      const state: Record<string, any> = {};
      checkRateLimit(makePacket(), state);
      resetRateLimit('player-1', state);
      expect(state['player-1']).toBeUndefined();
    });

    it('should handle unknown player silently', () => {
      const state: Record<string, any> = {};
      expect(() => resetRateLimit('unknown', state)).not.toThrow();
    });
  });

  describe('getCurrentRate', () => {
    it('should return current rate for a player', () => {
      const state: Record<string, any> = {};
      for (let i = 0; i < 5; i++) {
        checkRateLimit(makePacket({ timestamp: 1000 + i * 10 }), state);
      }
      expect(getCurrentRate('player-1', state)).toBe(5);
    });

    it('should return 0 for unknown player', () => {
      const state: Record<string, any> = {};
      expect(getCurrentRate('unknown', state)).toBe(0);
    });
  });

  describe('MIN_WINDOW_MS constant', () => {
    it('should be 100', () => {
      expect(MIN_WINDOW_MS).toBe(100);
    });
  });
});
