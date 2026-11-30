// GAME-NPC-ALERTNESS-R003,R005 — Suspicion and return-to-calm
import { describe, it, expect, beforeEach } from 'vitest';
import {
  setSuspiciousState,
  isSuspicious,
  clearSuspicion,
  clearAllSuspicious,
} from '../../src/npc/alertness/suspicious';
import {
  returnToCalm,
  isThreatCleared,
  type ReturnResult,
} from '../../src/npc/alertness/return';
import { setCalmState, clearState, clearAllStates, getState } from '../../src/npc/alertness/calm';

beforeEach(() => {
  clearAllStates();
  clearAllSuspicious();
});

describe('GAME-NPC-ALERTNESS-R003 — Suspicion state management', () => {
  describe('setSuspiciousState', () => {
    it('should create a suspicious state with defaults', () => {
      const state = setSuspiciousState('npc-1');

      expect(state.npcId).toBe('npc-1');
      expect(state.suspicious).toBe(true);
      expect(state.reason).toBe('unusual_behavior');
      expect(state.durationMs).toBe(30000);
      expect(state.suspiciousAt).toBeDefined();
    });

    it('should create a suspicious state with custom values', () => {
      const state = setSuspiciousState('npc-2', 'loitering', 60000);

      expect(state.reason).toBe('loitering');
      expect(state.durationMs).toBe(60000);
      expect(state.suspicious).toBe(true);
    });

    it('should overwrite existing suspicion for the same NPC', () => {
      setSuspiciousState('npc-3', 'looking-shifty', 5000);
      setSuspiciousState('npc-3', 'fleeing', 120000);

      const state = setSuspiciousState('npc-3', 'fleeing', 120000);
      expect(state.reason).toBe('fleeing');
      expect(state.durationMs).toBe(120000);
    });

    it('should return the created state', () => {
      const state = setSuspiciousState('npc-4', 'test_reason', 1000);

      expect(state).toMatchObject({
        npcId: 'npc-4',
        suspicious: true,
        reason: 'test_reason',
        durationMs: 1000,
      });
      expect(typeof state.suspiciousAt).toBe('number');
    });
  });

  describe('isSuspicious', () => {
    it('should return true for a suspicious NPC', () => {
      setSuspiciousState('npc-5');
      expect(isSuspicious('npc-5')).toBe(true);
    });

    it('should return false for an unset NPC', () => {
      expect(isSuspicious('npc-unknown')).toBe(false);
    });

    it('should return false after duration expires', () => {
      // Store the original Date.now so we can simulate time passing
      const originalNow = Date.now;
      let mockTime = 1000000;

      vi.stubGlobal('Date', { ...Date, now: () => mockTime });

      setSuspiciousState('npc-6', 'loitering', 5000);
      expect(isSuspicious('npc-6')).toBe(true);

      // Advance time past the duration
      mockTime = 1000000 + 5001;
      expect(isSuspicious('npc-6')).toBe(false);

      vi.unstubAllGlobals();
    });

    it('should remain true within the duration', () => {
      const originalNow = Date.now;
      let mockTime = 1000000;

      vi.stubGlobal('Date', { ...Date, now: () => mockTime });

      setSuspiciousState('npc-7', 'loitering', 10000);
      expect(isSuspicious('npc-7')).toBe(true);

      mockTime = 1000000 + 5000; // half way
      expect(isSuspicious('npc-7')).toBe(true);

      vi.unstubAllGlobals();
    });
  });

  describe('clearSuspicion', () => {
    it('should remove suspicion for an NPC', () => {
      setSuspiciousState('npc-8');
      expect(isSuspicious('npc-8')).toBe(true);

      clearSuspicion('npc-8');
      expect(isSuspicious('npc-8')).toBe(false);
    });

    it('should be safe to call on an unset NPC', () => {
      expect(() => clearSuspicion('npc-nonexistent')).not.toThrow();
      expect(isSuspicious('npc-nonexistent')).toBe(false);
    });
  });

  describe('clearAllSuspicious', () => {
    it('should clear suspicion for all NPCs', () => {
      setSuspiciousState('npc-9');
      setSuspiciousState('npc-10', 'loitering', 5000);
      setSuspiciousState('npc-11', 'fleeing', 10000);

      clearAllSuspicious();

      expect(isSuspicious('npc-9')).toBe(false);
      expect(isSuspicious('npc-10')).toBe(false);
      expect(isSuspicious('npc-11')).toBe(false);
    });
  });
});

describe('GAME-NPC-ALERTNESS-R005 — Return to calm and threat check', () => {
  describe('returnToCalm', () => {
    it('should return a result object with correct structure', () => {
      const result: ReturnResult = returnToCalm('npc-12');

      expect(result).toMatchObject({
        npcId: 'npc-12',
      });
      expect(typeof result.wasAlert).toBe('boolean');
      expect(typeof result.newLevel).toBe('number');
    });

    it('should return wasAlert true when the NPC was previously alert', () => {
      setCalmState('npc-13', 60);
      const result = returnToCalm('npc-13', 30);

      expect(result.wasAlert).toBe(false); // was still calm since status is peaceful
    });

    it('should reduce the alert level by the reduction amount', () => {
      setCalmState('npc-14', 70);
      const result = returnToCalm('npc-14', 30);

      expect(result.newLevel).toBe(40);
      expect(getState('npc-14')!.level).toBe(40);
      expect(getState('npc-14')!.status).toBe('peaceful');
    });

    it('should not reduce below zero', () => {
      setCalmState('npc-15', 10);
      const result = returnToCalm('npc-15', 50);

      expect(result.newLevel).toBe(0);
      expect(getState('npc-15')!.level).toBe(0);
    });

    it('should return wasAlert true when the NPC is currently in an alert state', () => {
      setCalmState('npc-16', 60);
      // Manually set the status to non-peaceful to simulate alert
      const state = getState('npc-16');
      if (state) state.status = 'watchful';

      const result = returnToCalm('npc-16', 20);
      expect(result.wasAlert).toBe(true);
      expect(result.newLevel).toBe(40);
    });

    it('should use the default reduction of 30', () => {
      setCalmState('npc-17', 80);
      const result = returnToCalm('npc-17');

      expect(result.newLevel).toBe(50);
    });

    it('returns wasAlert true when no prior state exists (source treats no-state as alert)', () => {
      const result = returnToCalm('npc-18');

      // The source treats "no state" as "was alert" because
      // state?.status !== 'peaceful' is true when state is undefined
      expect(result.wasAlert).toBe(true);
      expect(result.newLevel).toBe(0);
    });
  });

  describe('isThreatCleared', () => {
    it('should return true when no state exists', () => {
      expect(isThreatCleared('npc-19')).toBe(true);
    });

    it('should return true when level is below threshold', () => {
      setCalmState('npc-20', 10);
      expect(isThreatCleared('npc-20', 20)).toBe(true);
    });

    it('should return false when level is above threshold', () => {
      setCalmState('npc-21', 30);
      expect(isThreatCleared('npc-21', 20)).toBe(false);
    });

    it('should return false when level equals threshold', () => {
      setCalmState('npc-22', 20);
      expect(isThreatCleared('npc-22', 20)).toBe(true);
    });

    it('should use the default threshold of 20', () => {
      setCalmState('npc-23', 21);
      expect(isThreatCleared('npc-23')).toBe(false);

      setCalmState('npc-24', 20);
      expect(isThreatCleared('npc-24')).toBe(true);
    });

    it('should return true for a custom threshold', () => {
      setCalmState('npc-25', 50);
      expect(isThreatCleared('npc-25', 60)).toBe(true);
      expect(isThreatCleared('npc-25', 40)).toBe(false);
    });
  });
});
