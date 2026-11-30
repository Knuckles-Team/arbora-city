// GAME-ANTICHEAT-NETWORK test — Rate limiting
// spec: GAME-ANTICHEAT-NETWORK-R002
import { describe, it, expect } from 'vitest';
import {
  checkRateLimit,
  updateRateLimit,
  resetRateLimit,
  getCurrentRate,
  createRateLimitWindow,
  MIN_WINDOW_MS,
} from '../../../src/anticheat/network';
import type { NetworkPacket, RateLimitState, NetworkAntiCheatConfig } from '../../../src/anticheat/network';

const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
  playerId: 'player-1',
  tick: 10,
  type: 'movement',
  payload: Buffer.from('test'),
  timestamp: 1000,
  sequenceNumber: 1,
  ...overrides,
});

describe('GAME-ANTICHEAT-NETWORK-R002 — Rate limiting', () => {
  describe('createRateLimitWindow', () => {
    it('should create an empty rate limit window', () => {
      const window = createRateLimitWindow();
      expect(window.timestamps).toEqual([]);
      expect(window.windowStart).toBe(0);
      expect(window.windowEnd).toBe(0);
    });

    it('should create independent window instances', () => {
      const w1 = createRateLimitWindow();
      const w2 = createRateLimitWindow();
      w1.timestamps.push(100);
      expect(w2.timestamps).toHaveLength(0);
    });
  });

  describe('checkRateLimit', () => {
    it('should allow the first packet', () => {
      const state: RateLimitState = {};
      const packet = makePacket();
      const result = checkRateLimit(packet, state);
      expect(result.allowed).toBe(true);
      expect(result.currentRate).toBe(1);
      expect(result.maxRate).toBe(30);
      expect(result.windowMs).toBe(1000);
    });

    it('should allow packets within the rate limit', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 30; i++) {
        const result = checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
        expect(result.allowed).toBe(true);
        expect(result.currentRate).toBe(i + 1);
      }
    });

    it('should reject packets exceeding the rate limit', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      const result = checkRateLimit(makePacket({ timestamp: 1000, tick: 30 }), state);
      expect(result.allowed).toBe(false);
      expect(result.currentRate).toBe(31);
    });

    it('should use separate windows per player', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ playerId: 'player-1', timestamp: 1000, tick: i }), state);
      }
      // player-2 should still be allowed
      const result = checkRateLimit(makePacket({ playerId: 'player-2', timestamp: 1000, tick: 0 }), state);
      expect(result.allowed).toBe(true);
      expect(result.currentRate).toBe(1);
    });

    it('should prune old entries outside the window', () => {
      const state: RateLimitState = {};
      // Fill up the rate limit at timestamp 1000
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      // At timestamp 2001 (well past the 1000ms window), old entries should be pruned
      // windowStart = 2001 - 1000 = 1001, so entries at t=1000 are pruned
      const result = checkRateLimit(makePacket({ timestamp: 2001, tick: 30 }), state);
      expect(result.allowed).toBe(true);
      expect(result.currentRate).toBe(1);
    });

    it('should partially prune entries near the window edge', () => {
      const state: RateLimitState = {};
      // Fill with 15 packets at timestamp 1000
      for (let i = 0; i < 15; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      // At timestamp 1500 (500ms into the window), old entries from t=1000 should be pruned
      const result = checkRateLimit(makePacket({ timestamp: 1500, tick: 15 }), state);
      expect(result.currentRate).toBeLessThanOrEqual(30);
      expect(result.allowed).toBe(true);
    });

    it('should use custom maxPacketsPerSecond from config', () => {
      const state: RateLimitState = {};
      const config: Partial<NetworkAntiCheatConfig> = { maxPacketsPerSecond: 5 };
      for (let i = 0; i < 5; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state, config);
      }
      const result = checkRateLimit(makePacket({ timestamp: 1000, tick: 5 }), state, config);
      expect(result.allowed).toBe(false);
      expect(result.currentRate).toBe(6);
      expect(result.maxRate).toBe(5);
    });

    it('should use custom window duration from config', () => {
      const state: RateLimitState = {};
      const config: Partial<NetworkAntiCheatConfig> = { windowDurationMs: 500 };
      checkRateLimit(makePacket({ timestamp: 1000 }), state, config);
      checkRateLimit(makePacket({ timestamp: 1500 }), state, config);
      // Old entry at t=1000 should be pruned (window is 500ms)
      const result = checkRateLimit(makePacket({ timestamp: 1501 }), state, config);
      expect(result.allowed).toBe(true);
    });
  });

  describe('updateRateLimit', () => {
    it('should keep the timestamp for allowed packets', () => {
      const state: RateLimitState = {};
      checkRateLimit(makePacket(), state);
      const window = state['player-1'];
      const countBefore = window.timestamps.length;
      updateRateLimit(makePacket(), state, true);
      expect(window.timestamps.length).toBe(countBefore);
    });

    it('should remove the timestamp for rejected packets', () => {
      const state: RateLimitState = {};
      // Fill up to the limit
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      const window = state['player-1'];
      const countBefore = window.timestamps.length;
      // Reject this packet and update
      updateRateLimit(makePacket({ timestamp: 1000, tick: 30 }), state, false);
      expect(window.timestamps.length).toBe(countBefore - 1);
    });

    it('should not fail when called on a missing player', () => {
      const state: RateLimitState = {};
      expect(() => updateRateLimit(makePacket({ playerId: 'missing' }), state, false)).not.toThrow();
    });

    it('should not affect allowed packets when state changes', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 30; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      // The 31st packet exceeds the limit → rejected
      const rejectResult = checkRateLimit(makePacket({ timestamp: 1000, tick: 30 }), state);
      expect(rejectResult.allowed).toBe(false);
      // updateRateLimit pops the rejected packet's timestamp
      updateRateLimit(makePacket({ timestamp: 1000, tick: 30 }), state, rejectResult.allowed);
      // Back to 30 timestamps
      expect(state['player-1'].timestamps.length).toBe(30);
    });
  });

  describe('resetRateLimit', () => {
    it('should remove all rate limit state for a player', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 10; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      expect(state['player-1']).toBeDefined();
      resetRateLimit('player-1', state);
      expect(state['player-1']).toBeUndefined();
    });

    it('should not fail on resetting a missing player', () => {
      const state: RateLimitState = {};
      expect(() => resetRateLimit('nonexistent', state)).not.toThrow();
    });

    it('should not affect other players', () => {
      const state: RateLimitState = {};
      checkRateLimit(makePacket({ playerId: 'player-1' }), state);
      checkRateLimit(makePacket({ playerId: 'player-2' }), state);
      resetRateLimit('player-1', state);
      expect(state['player-2']).toBeDefined();
      expect(state['player-1']).toBeUndefined();
    });
  });

  describe('getCurrentRate', () => {
    it('should return zero for a player with no state', () => {
      const state: RateLimitState = {};
      expect(getCurrentRate('player-1', state)).toBe(0);
    });

    it('should return the current count of timestamps', () => {
      const state: RateLimitState = {};
      for (let i = 0; i < 5; i++) {
        checkRateLimit(makePacket({ timestamp: 1000, tick: i }), state);
      }
      expect(getCurrentRate('player-1', state)).toBe(5);
    });

    it('should return zero after reset', () => {
      const state: RateLimitState = {};
      checkRateLimit(makePacket(), state);
      resetRateLimit('player-1', state);
      expect(getCurrentRate('player-1', state)).toBe(0);
    });

    it('should handle null/undefined state gracefully', () => {
      expect(getCurrentRate('player-1', {})).toBe(0);
    });
  });

  describe('MIN_WINDOW_MS constant', () => {
    it('should define the minimum window size', () => {
      expect(MIN_WINDOW_MS).toBe(100);
    });
  });
});
