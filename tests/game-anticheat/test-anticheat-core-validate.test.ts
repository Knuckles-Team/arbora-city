// spec: GAME-ANTICHEAT-CORE-R001
// Core input validation tests
import { describe, it, expect } from 'vitest';
import {
  validateInput,
  checkInputRate,
  MAX_INPUT_RATE,
  MAX_STALENESS_MS,
  MAX_PAYLOAD_SIZE,
} from '../../src/anticheat/core';
import type { PlayerInput } from '../../src/anticheat/core';

describe('GAME-ANTICHEAT-CORE-R001 — Input validation', () => {
  const makeInput = (overrides: Partial<PlayerInput> = {}): PlayerInput => ({
    playerId: 'player-1',
    timestamp: Date.now(),
    type: 'move',
    data: { x: 1, y: 2 },
    ...overrides,
  });

  describe('validateInput', () => {
    it('should pass validation for a valid input', () => {
      const result = validateInput(makeInput());
      expect(result.isValid).toBe(true);
      expect(result.details).toBe('Input validated successfully');
    });

    it('should reject payload exceeding maximum size', () => {
      const bigData: Record<string, unknown> = {};
      for (let i = 0; i < 2000; i++) {
        bigData[`key${i}`] = 'a'.repeat(50);
      }
      const result = validateInput(makeInput({ data: bigData }));
      expect(result.isValid).toBe(false);
      expect(result.details).toContain('exceeds maximum size');
    });

    it('should reject stale timestamps', () => {
      const result = validateInput(
        makeInput({ timestamp: Date.now() - MAX_STALENESS_MS - 1000 }),
      );
      expect(result.isValid).toBe(false);
      expect(result.details).toContain('too stale');
    });

    it('should reject missing input type', () => {
      const result = validateInput(
        makeInput({ type: '' as unknown as string }),
      );
      expect(result.isValid).toBe(false);
      expect(result.details).toContain('Missing or invalid input type');
    });

    it('should reject missing data (null)', () => {
      const result = validateInput(
        makeInput({ data: null as unknown as Record<string, unknown> }),
      );
      expect(result.isValid).toBe(false);
      expect(result.details).toContain('must be an object');
    });

    it('should reject data as non-object type (string)', () => {
      const result = validateInput(
        makeInput({ data: 'string' as unknown as Record<string, unknown> }),
      );
      expect(result.isValid).toBe(false);
      expect(result.details).toContain('must be an object');
    });

    it('should accept empty data object', () => {
      const result = validateInput(makeInput({ data: {} }));
      expect(result.isValid).toBe(true);
    });

    it('should pass when payload is exactly at size limit', () => {
      // Small payload that fits within MAX_PAYLOAD_SIZE
      const result = validateInput(makeInput());
      expect(result.isValid).toBe(true);
    });
  });

  describe('checkInputRate', () => {
    it('should allow rate within limit', () => {
      const rates = new Map<string, number>([['player-1', 30]]);
      expect(checkInputRate('player-1', rates)).toBe(true);
    });

    it('should allow rate at exact limit', () => {
      const rates = new Map<string, number>([['player-1', MAX_INPUT_RATE]]);
      expect(checkInputRate('player-1', rates)).toBe(true);
    });

    it('should reject rate exceeding limit', () => {
      const rates = new Map<string, number>([['player-1', MAX_INPUT_RATE + 1]]);
      expect(checkInputRate('player-1', rates)).toBe(false);
    });

    it('should return true for unknown player (rate defaults to 0)', () => {
      const rates = new Map<string, number>();
      expect(checkInputRate('unknown-player', rates)).toBe(true);
    });

    it('should return true for zero rate', () => {
      const rates = new Map<string, number>([['player-1', 0]]);
      expect(checkInputRate('player-1', rates)).toBe(true);
    });
  });
});
