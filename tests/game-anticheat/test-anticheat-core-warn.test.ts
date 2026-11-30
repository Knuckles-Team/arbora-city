// spec: GAME-ANTICHEAT-CORE-R005
// Core warning tests
import { describe, it, expect } from 'vitest';
import {
  issueWarning,
  exceedsWarningThreshold,
  getWarningCount,
  clearWarnings,
  MAX_WARNINGS_BEFORE_BAN,
} from '../../src/anticheat/core';
import type { WarningStore } from '../../src/anticheat/core';

describe('GAME-ANTICHEAT-CORE-R005 — Warning system', () => {
  describe('issueWarning', () => {
    it('should issue the first warning', () => {
      const store: WarningStore = {};
      const result = issueWarning('player-1', 'Suspicious speed', store);
      expect(result.issued).toBe(true);
      expect(result.warning).not.toBeNull();
      expect(result.warning!.warningNumber).toBe(1);
      expect(result.warning!.message).toBe('Warning 1: Suspicious speed');
      expect(result.warning!.reason).toBe('Suspicious speed');
    });

    it('should increment warning number on repeated warnings', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'First', store);
      issueWarning('player-1', 'Second', store);
      const result = issueWarning('player-1', 'Third', store);
      expect(result.warning!.warningNumber).toBe(3);
      expect(result.warning!.message).toBe('Warning 3: Third');
    });

    it('should track separate warning counts per player', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'Warning 1', store);
      issueWarning('player-1', 'Warning 2', store);
      const result = issueWarning('player-2', 'Warning 1 for p2', store);
      expect(result.warning!.warningNumber).toBe(1);
    });

    it('should return issued: true with a warning object', () => {
      const store: WarningStore = {};
      const result = issueWarning('player-1', 'test', store);
      expect(result.issued).toBe(true);
      expect(typeof result.warning!.timestamp).toBe('number');
    });

    it('should update the store count', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'test', store);
      expect(store['player-1']).toBe(1);
      issueWarning('player-1', 'test', store);
      expect(store['player-1']).toBe(2);
    });
  });

  describe('exceedsWarningThreshold', () => {
    it('should return true when count reaches max', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'w1', store);
      issueWarning('player-1', 'w2', store);
      issueWarning('player-1', 'w3', store);
      expect(exceedsWarningThreshold(store, 'player-1')).toBe(true);
    });

    it('should return false below max', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'w1', store);
      issueWarning('player-1', 'w2', store);
      expect(exceedsWarningThreshold(store, 'player-1')).toBe(false);
    });

    it('should return false for unknown player', () => {
      const store: WarningStore = {};
      expect(exceedsWarningThreshold(store, 'unknown')).toBe(false);
    });
  });

  describe('getWarningCount', () => {
    it('should return current warning count', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'w1', store);
      issueWarning('player-1', 'w2', store);
      expect(getWarningCount(store, 'player-1')).toBe(2);
    });

    it('should return 0 for unknown player', () => {
      const store: WarningStore = {};
      expect(getWarningCount(store, 'unknown')).toBe(0);
    });
  });

  describe('clearWarnings', () => {
    it('should reset warning count for a player', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'w1', store);
      issueWarning('player-1', 'w2', store);
      clearWarnings(store, 'player-1');
      expect(getWarningCount(store, 'player-1')).toBe(0);
    });

    it('should not affect other players', () => {
      const store: WarningStore = {};
      issueWarning('player-1', 'w1', store);
      issueWarning('player-2', 'w1', store);
      clearWarnings(store, 'player-1');
      expect(getWarningCount(store, 'player-1')).toBe(0);
      expect(getWarningCount(store, 'player-2')).toBe(1);
    });

    it('should silently handle unknown player', () => {
      const store: WarningStore = {};
      clearWarnings(store, 'unknown');
      expect(getWarningCount(store, 'unknown')).toBe(0);
    });
  });

  describe('MAX_WARNINGS_BEFORE_BAN constant', () => {
    it('should be 3', () => {
      expect(MAX_WARNINGS_BEFORE_BAN).toBe(3);
    });
  });
});
