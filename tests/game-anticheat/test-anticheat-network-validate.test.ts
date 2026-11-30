// spec: GAME-ANTICHEAT-NETWORK-R001
// Network packet validation tests
import { describe, it, expect } from 'vitest';
import {
  validatePacket,
  validateSequence,
  updateSequence,
  MAX_PACKET_SIZE,
  MIN_PACKET_SIZE,
  MAX_SEQUENCE_GAP,
} from '../../src/anticheat/network';
import type { NetworkPacket } from '../../src/anticheat/network';

const now = Date.now();

describe('GAME-ANTICHEAT-NETWORK-R001 — Packet validation', () => {
  const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
    playerId: 'player-1',
    tick: 100,
    type: 'move',
    payload: Buffer.from('test data'),
    timestamp: now,
    sequenceNumber: 1,
    ...overrides,
  });

  describe('validatePacket', () => {
    it('should validate a correct packet', () => {
      const result = validatePacket(makePacket());
      expect(result.valid).toBe(true);
      expect(result.reason).toBe('');
    });

    it('should reject oversized packets', () => {
      const largePayload = Buffer.alloc(MAX_PACKET_SIZE + 1, 0);
      const result = validatePacket(makePacket({ payload: largePayload }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds max');
    });

    it('should reject undersized packets', () => {
      const smallPayload = Buffer.alloc(MIN_PACKET_SIZE - 1, 0);
      const result = validatePacket(makePacket({ payload: smallPayload }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('below minimum');
    });

    it('should accept minimum size packet', () => {
      const minPayload = Buffer.alloc(MIN_PACKET_SIZE, 0);
      const result = validatePacket(makePacket({ payload: minPayload }));
      expect(result.valid).toBe(true);
    });

    it('should reject empty player ID', () => {
      const result = validatePacket(makePacket({ playerId: '' }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Invalid player ID');
    });

    it('should reject missing player ID', () => {
      const result = validatePacket(makePacket({ playerId: '' as unknown as string }));
      expect(result.valid).toBe(false);
    });

    it('should reject invalid packet type', () => {
      const result = validatePacket(makePacket({ type: '' as unknown as string }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Invalid packet type');
    });

    it('should reject future timestamps', () => {
      const result = validatePacket(makePacket({ timestamp: now + 10000 }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('future');
    });

    it('should reject negative tick values', () => {
      const result = validatePacket(makePacket({ tick: -1 }));
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('Negative tick');
    });

    it('should accept zero tick', () => {
      const result = validatePacket(makePacket({ tick: 0 }));
      expect(result.valid).toBe(true);
    });

    it('should accept large valid payload', () => {
      const payload = Buffer.alloc(MAX_PACKET_SIZE, 0);
      const result = validatePacket(makePacket({ payload }));
      expect(result.valid).toBe(true);
    });

    it('should reject payload just over limit with custom config', () => {
      const payload = Buffer.alloc(5000, 0);
      const result = validatePacket(makePacket({ payload }), { maxPacketSize: 2048 });
      expect(result.valid).toBe(false);
    });
  });

  describe('validateSequence', () => {
    it('should accept next sequential number', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      expect(validateSequence(makePacket({ sequenceNumber: 6 }), lastSeq)).toBe(true);
    });

    it('should accept same sequence number (edge case)', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      expect(validateSequence(makePacket({ sequenceNumber: 5 }), lastSeq)).toBe(true);
    });

    it('should accept small backward sequence within gap', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      // gap = 3 - 5 = -2, which is >= -10 (MAX_SEQUENCE_GAP)
      expect(validateSequence(makePacket({ sequenceNumber: 3 }), lastSeq)).toBe(true);
    });

    it('should reject large backward sequence (possible replay)', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      // gap = -15, which is < -10 (MAX_SEQUENCE_GAP)
      expect(validateSequence(makePacket({ sequenceNumber: -10 }), lastSeq)).toBe(false);
    });

    it('should reject large forward gap (possible injection)', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      // gap = 20 - 5 = 15, which is > 10 (MAX_SEQUENCE_GAP)
      expect(validateSequence(makePacket({ sequenceNumber: 20 }), lastSeq)).toBe(false);
    });

    it('should handle first packet with no last sequence', () => {
      const lastSeq = new Map<string, number>();
      expect(validateSequence(makePacket({ sequenceNumber: 1 }), lastSeq)).toBe(true);
    });

    it('should handle exactly at gap boundary', () => {
      const lastSeq = new Map<string, number>([['player-1', 0]]);
      // gap = 10 - 0 = 10, which is exactly MAX_SEQUENCE_GAP → true
      expect(validateSequence(makePacket({ sequenceNumber: 10 }), lastSeq)).toBe(true);
    });

    it('should reject just over gap boundary', () => {
      const lastSeq = new Map<string, number>([['player-1', 0]]);
      // gap = 11 - 0 = 11 > 10 → false
      expect(validateSequence(makePacket({ sequenceNumber: 11 }), lastSeq)).toBe(false);
    });
  });

  describe('updateSequence', () => {
    it('should update sequence for a player', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 5, lastSeq);
      expect(lastSeq.get('player-1')).toBe(5);
    });

    it('should only increase sequence number', () => {
      const lastSeq = new Map<string, number>([['player-1', 10]]);
      updateSequence('player-1', 5, lastSeq);
      expect(lastSeq.get('player-1')).toBe(10);
    });

    it('should update sequence number when greater', () => {
      const lastSeq = new Map<string, number>([['player-1', 5]]);
      updateSequence('player-1', 10, lastSeq);
      expect(lastSeq.get('player-1')).toBe(10);
    });

    it('should handle first update correctly', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 0, lastSeq);
      expect(lastSeq.get('player-1')).toBe(0);
    });
  });
});
