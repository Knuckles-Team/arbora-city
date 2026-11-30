// GAME-NPC-ALERTNESS-R001 — Calm state management
import { describe, it, expect, beforeEach } from 'vitest';
import {
  setCalmState,
  getState,
  isCalm,
  getLevel,
  clearState,
  clearAllStates,
} from '../../src/npc/alertness/calm';
import type { AlertnessConfig } from '../../src/npc/alertness/calm';

beforeEach(() => {
  clearAllStates();
});

describe('GAME-NPC-ALERTNESS-R001 — Calm state management', () => {
  describe('setCalmState', () => {
    it('should create a calm state with default level 0', () => {
      const config = setCalmState('npc-1');

      expect(config.npcId).toBe('npc-1');
      expect(config.level).toBe(0);
      expect(config.status).toBe('peaceful');
      expect(config.lastChanged).toBeDefined();
    });

    it('should create a calm state with a custom level', () => {
      const config = setCalmState('npc-2', 25);

      expect(config.level).toBe(25);
      expect(config.status).toBe('peaceful');
      expect(config.npcId).toBe('npc-2');
    });

    it('should clamp level to minimum 0', () => {
      const config = setCalmState('npc-3', -10);

      expect(config.level).toBe(0);
    });

    it('should clamp level to maximum 100', () => {
      const config = setCalmState('npc-4', 150);

      expect(config.level).toBe(100);
    });

    it('should overwrite existing state for the same NPC', () => {
      setCalmState('npc-5', 10);
      const firstState = getState('npc-5');
      expect(firstState).toBeDefined();
      expect(firstState!.level).toBe(10);

      setCalmState('npc-5', 50);
      const newState = getState('npc-5');
      expect(newState!.level).toBe(50);
      expect(newState!.status).toBe('peaceful');
    });

    it('should return the created config', () => {
      const config = setCalmState('npc-6', 42);
      expect(config).toEqual({
        npcId: 'npc-6',
        level: 42,
        status: 'peaceful',
        lastChanged: expect.any(Number),
      });
    });
  });

  describe('getState', () => {
    it('should return undefined for an unset NPC', () => {
      clearAllStates();
      expect(getState('npc-unknown')).toBeUndefined();
    });

    it('should return the stored config for a known NPC', () => {
      setCalmState('npc-7', 60);
      const state = getState('npc-7');

      expect(state).toBeDefined();
      expect(state!.npcId).toBe('npc-7');
      expect(state!.level).toBe(60);
      expect(state!.status).toBe('peaceful');
    });

    it('returns the stored reference (mutations are visible)', () => {
      setCalmState('npc-8', 33);
      const state = getState('npc-8');

      // The returned state IS the stored object — mutating it mutates the store
      if (state) {
        state.level = 999;
      }

      // Since it's the same reference, the mutation persists
      expect(getState('npc-8')!.level).toBe(999);
    });
  });

  describe('isCalm', () => {
    it('should return true for a calm NPC', () => {
      setCalmState('npc-9');
      expect(isCalm('npc-9')).toBe(true);
    });

    it('should return false for an unset NPC', () => {
      expect(isCalm('npc-10')).toBe(false);
    });

    it('should return true for an NPC with any level set to calm', () => {
      setCalmState('npc-11', 100);
      expect(isCalm('npc-11')).toBe(true);
    });
  });

  describe('getLevel', () => {
    it('should return the correct level', () => {
      setCalmState('npc-12', 45);
      expect(getLevel('npc-12')).toBe(45);
    });

    it('should return 0 for an unset NPC', () => {
      expect(getLevel('npc-13')).toBe(0);
    });

    it('should return 0 for a newly created calm NPC', () => {
      setCalmState('npc-14');
      expect(getLevel('npc-14')).toBe(0);
    });

    it('should return the clamped level at boundaries', () => {
      setCalmState('npc-15', 0);
      expect(getLevel('npc-15')).toBe(0);

      setCalmState('npc-16', 100);
      expect(getLevel('npc-16')).toBe(100);
    });
  });

  describe('clearState', () => {
    it('should remove a specific NPC state', () => {
      setCalmState('npc-17', 30);
      setCalmState('npc-18', 60);

      clearState('npc-17');

      expect(getState('npc-17')).toBeUndefined();
      expect(getState('npc-18')!.level).toBe(60);
    });

    it('should be safe to call on an unset NPC', () => {
      expect(() => clearState('npc-nonexistent')).not.toThrow();
      expect(getState('npc-nonexistent')).toBeUndefined();
    });
  });

  describe('clearAllStates', () => {
    it('should remove all NPC states', () => {
      setCalmState('npc-19', 10);
      setCalmState('npc-20', 20);
      setCalmState('npc-21', 30);

      clearAllStates();

      expect(getState('npc-19')).toBeUndefined();
      expect(getState('npc-20')).toBeUndefined();
      expect(getState('npc-21')).toBeUndefined();
      expect(isCalm('npc-19')).toBe(false);
      expect(getLevel('npc-19')).toBe(0);
    });
  });
});
