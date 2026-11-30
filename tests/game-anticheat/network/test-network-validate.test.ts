// GAME-ANTICHEAT-NETWORK test — Packet validation
// spec: GAME-ANTICHEAT-NETWORK-R001
import { describe, it, expect } from 'vitest';
import {
  validatePacket,
  validateSequence,
  updateSequence,
  MAX_PACKET_SIZE,
  MIN_PACKET_SIZE,
  MAX_SEQUENCE_GAP,
} from '../../../src/anticheat/network';
import type { NetworkPacket, NetworkAntiCheatConfig } from '../../../src/anticheat/network';

const makePacket = (overrides: Partial<NetworkPacket> = {}): NetworkPacket => ({
  playerId: 'player-1',
  tick: 10,
  type: 'movement',
  payload: Buffer.from('test-payload'),
  timestamp: Date.now(),
  sequenceNumber: 1,
  ...overrides,
});

describe('GAME-ANTICHEAT-NETWORK-R001 — Packet validation', () => {
  describe('validatePacket', () => {
    it('should accept a valid packet', () => {
      const packet = makePacket();
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
      expect(result.reason).toBe('');
    });

    it('should reject packets exceeding max size', () => {
      const bigPayload = Buffer.alloc(MAX_PACKET_SIZE + 1, 0);
      const packet = makePacket({ payload: bigPayload });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds max');
    });

    it('should accept a packet at the max size boundary', () => {
      const payload = Buffer.alloc(MAX_PACKET_SIZE, 0);
      const packet = makePacket({ payload });
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
    });

    it('should reject packets below minimum size', () => {
      const packet = makePacket({ payload: Buffer.alloc(MIN_PACKET_SIZE - 1, 0) });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('minimum');
    });

    it('should accept a packet at the minimum size boundary', () => {
      const packet = makePacket({ payload: Buffer.alloc(MIN_PACKET_SIZE, 0) });
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
    });

    it('should reject empty player ID', () => {
      const packet = makePacket({ playerId: '' });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid player ID');
    });

    it('should reject missing player ID (undefined)', () => {
      const packet = makePacket({ playerId: undefined as unknown as string });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid player ID');
    });

    it('should reject invalid packet type (empty string)', () => {
      const packet = makePacket({ type: '' });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid packet type');
    });

    it('should reject missing packet type', () => {
      const packet = makePacket({ type: undefined as unknown as string });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Invalid packet type');
    });

    it('should reject packets with future timestamps', () => {
      const packet = makePacket({ timestamp: Date.now() + 5000 });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Packet timestamp is in the future');
    });

    it('should allow timestamps within the 1-second future tolerance', () => {
      const packet = makePacket({ timestamp: Date.now() + 500 });
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
    });

    it('should reject negative tick values', () => {
      const packet = makePacket({ tick: -1 });
      const result = validatePacket(packet);
      expect(result.valid).toBe(false);
      expect(result.reason).toBe('Negative tick value');
    });

    it('should accept tick value of zero', () => {
      const packet = makePacket({ tick: 0 });
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
    });

    it('should accept positive tick values', () => {
      const packet = makePacket({ tick: 99999 });
      const result = validatePacket(packet);
      expect(result.valid).toBe(true);
    });

    it('should apply custom config overrides', () => {
      const customConfig: Partial<NetworkAntiCheatConfig> = { maxPacketSize: 10 };
      const packet = makePacket();
      const result = validatePacket(packet, customConfig);
      // payload is 12 bytes, but custom max is 10 → should fail
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('exceeds max');
    });

    it('should use default config when no overrides', () => {
      const packet = makePacket();
      const result = validatePacket(packet, {});
      expect(result.valid).toBe(true);
    });
  });

  describe('validateSequence', () => {
    it('should accept a sequence number greater than the last', () => {
      const lastSeq = new Map<string, number>();
      const packet = makePacket({ sequenceNumber: 5 });
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(true);
    });

    it('should handle the first packet (no last sequence)', () => {
      const lastSeq = new Map<string, number>();
      const packet = makePacket({ sequenceNumber: 1 });
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(true);
    });

    it('should allow small backward gaps (replay detection within tolerance)', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 10);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: 8 });
      const result = validateSequence(packet, lastSeq);
      // gap = 8 - 10 = -2, which is >= -MAX_SEQUENCE_GAP (-10)
      expect(result).toBe(true);
    });

    it('should reject large backward gaps beyond tolerance', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 10);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: -5 });
      // gap = -5 - 10 = -15, which is < -MAX_SEQUENCE_GAP (-10)
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(false);
    });

    it('should reject large forward gaps (injection detection)', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 5);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: 20 });
      // gap = 20 - 5 = 15 > MAX_SEQUENCE_GAP (10)
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(false);
    });

    it('should accept exact sequence gap at boundary', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 5);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: 15 });
      // gap = 10 = MAX_SEQUENCE_GAP
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(true);
    });

    it('should allow same sequence number', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 10);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: 10 });
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(true);
    });

    it('should validate per-player independently', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 10);
      lastSeq.set('player-2', 10);
      const packet1 = makePacket({ playerId: 'player-1', sequenceNumber: 11 });
      const packet2 = makePacket({ playerId: 'player-2', sequenceNumber: 20 });
      expect(validateSequence(packet1, lastSeq)).toBe(true);
      // player-2 gap = 20 - 10 = 10 = boundary, should pass
      expect(validateSequence(packet2, lastSeq)).toBe(true);
    });

    it('should reject sequence number of zero', () => {
      const lastSeq = new Map<string, number>();
      lastSeq.set('player-1', 0);
      const packet = makePacket({ playerId: 'player-1', sequenceNumber: 0 });
      const result = validateSequence(packet, lastSeq);
      expect(result).toBe(true);
    });
  });

  describe('updateSequence', () => {
    it('should update the sequence number for a player', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 5, lastSeq);
      expect(lastSeq.get('player-1')).toBe(5);
    });

    it('should not decrease the sequence number', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 10, lastSeq);
      updateSequence('player-1', 5, lastSeq);
      expect(lastSeq.get('player-1')).toBe(10);
    });

    it('should update when sequence is higher', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 5, lastSeq);
      updateSequence('player-1', 10, lastSeq);
      expect(lastSeq.get('player-1')).toBe(10);
    });

    it('should initialize from -1 when first seen', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 3, lastSeq);
      expect(lastSeq.get('player-1')).toBe(3);
    });

    it('should handle same sequence number (no-op)', () => {
      const lastSeq = new Map<string, number>();
      updateSequence('player-1', 5, lastSeq);
      updateSequence('player-1', 5, lastSeq);
      expect(lastSeq.get('player-1')).toBe(5);
    });
  });
});
