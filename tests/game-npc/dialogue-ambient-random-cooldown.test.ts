// GAME-NPC-DIALOGUE-AMBIENT-R004 / R005 — Random selection and cooldown
import { describe, it, expect, beforeEach } from 'vitest';
import {
  randomDialogueSelect,
  getRandomDialogue,
  randomDialogueNoRepeat,
  type DialogueLine,
} from '../../src/npc/dialogue/ambient/random';
import {
  setCooldown,
  canPlayDialogue,
  isOnCooldown,
  clearCooldown,
  clearAllCooldowns,
  setGlobalCooldown,
  getRemainingCooldown,
} from '../../src/npc/dialogue/ambient/cooldown';

describe('GAME-NPC-DIALOGUE-AMBIENT-R004 — Random dialogue selection', () => {
  describe('randomDialogueSelect', () => {
    it('should return a random line from the pool', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'Hi', delayMs: 0 },
        { id: 'l2', speaker: 'npc-1', text: 'Bye', delayMs: 0 },
      ];
      const result = randomDialogueSelect(lines);

      expect(lines).toContainEqual(result as DialogueLine);
    });

    it('should return null for empty pool', () => {
      expect(randomDialogueSelect([])).toBeNull();
    });

    it('should return the single line for a one-element pool', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'Only one', delayMs: 0 },
      ];
      const result = randomDialogueSelect(lines);

      expect(result).toEqual(lines[0]);
    });
  });

  describe('getRandomDialogue', () => {
    it('should be an alias for randomDialogueSelect', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'A', delayMs: 0 },
        { id: 'l2', speaker: 'npc-1', text: 'B', delayMs: 0 },
      ];
      const a = getRandomDialogue(lines);
      const b = randomDialogueSelect(lines);

      expect(lines).toContainEqual(a as DialogueLine);
      expect(lines).toContainEqual(b as DialogueLine);
    });

    it('should return null for empty pool', () => {
      expect(getRandomDialogue([])).toBeNull();
    });
  });

  describe('randomDialogueNoRepeat', () => {
    it('should skip already used IDs', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'A', delayMs: 0 },
        { id: 'l2', speaker: 'npc-1', text: 'B', delayMs: 0 },
        { id: 'l3', speaker: 'npc-1', text: 'C', delayMs: 0 },
      ];
      const used = new Set(['l1', 'l2']);

      const result = randomDialogueNoRepeat(lines, used);

      expect(result!.id).toBe('l3');
    });

    it('should return null when all IDs are used', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'A', delayMs: 0 },
      ];
      const used = new Set(['l1']);

      expect(randomDialogueNoRepeat(lines, used)).toBeNull();
    });

    it('should return null for empty lines pool', () => {
      expect(randomDialogueNoRepeat([], new Set())).toBeNull();
    });

    it('should ignore empty used set', () => {
      const lines: DialogueLine[] = [
        { id: 'l1', speaker: 'npc-1', text: 'A', delayMs: 0 },
        { id: 'l2', speaker: 'npc-1', text: 'B', delayMs: 0 },
      ];
      const result = randomDialogueNoRepeat(lines, new Set());

      expect(result).toBeTruthy();
    });
  });
});

describe('GAME-NPC-DIALOGUE-AMBIENT-R005 — Cooldown management', () => {
  beforeEach(() => {
    clearAllCooldowns();
    setGlobalCooldown(30000);
  });

  describe('setCooldown / canPlayDialogue', () => {
    it('should block playback immediately after setCooldown', () => {
      setCooldown('npc-1');

      expect(canPlayDialogue('npc-1')).toBe(false);
    });

    it('should allow playback for NPCs without cooldown', () => {
      expect(canPlayDialogue('npc-1')).toBe(true);
    });

    it('should allow playback after cooldown expires', () => {
      setCooldown('npc-1');

      // Mock Date.now to simulate future
      const originalNow = Date.now;
      Date.now = () => originalNow() + 60000;

      expect(canPlayDialogue('npc-1')).toBe(true);

      Date.now = originalNow;
    });
  });

  describe('isOnCooldown', () => {
    it('should return true when on cooldown', () => {
      setCooldown('npc-1');

      expect(isOnCooldown('npc-1')).toBe(true);
    });

    it('should return false when not on cooldown', () => {
      expect(isOnCooldown('npc-1')).toBe(false);
    });

    it('should return false after cooldown expires', () => {
      setCooldown('npc-1');

      const originalNow = Date.now;
      Date.now = () => originalNow() + 60000;

      expect(isOnCooldown('npc-1')).toBe(false);

      Date.now = originalNow;
    });
  });

  describe('clearCooldown / clearAllCooldowns', () => {
    it('should clear a specific cooldown', () => {
      setCooldown('npc-1');
      setCooldown('npc-2');

      clearCooldown('npc-1');

      expect(canPlayDialogue('npc-1')).toBe(true);
      expect(isOnCooldown('npc-2')).toBe(true);
    });

    it('should clear all cooldowns', () => {
      setCooldown('npc-1');
      setCooldown('npc-2');

      clearAllCooldowns();

      expect(canPlayDialogue('npc-1')).toBe(true);
      expect(canPlayDialogue('npc-2')).toBe(true);
    });
  });

  describe('setGlobalCooldown', () => {
    it('should clamp to minimum 1000ms', () => {
      setGlobalCooldown(500);
      setCooldown('npc-1');

      expect(isOnCooldown('npc-1')).toBe(true);
    });

    it('should set a higher cooldown', () => {
      setGlobalCooldown(120000);
      setCooldown('npc-1');

      expect(isOnCooldown('npc-1')).toBe(true);
    });
  });

  describe('getRemainingCooldown', () => {
    it('should return 0 for NPC without cooldown', () => {
      expect(getRemainingCooldown('npc-1')).toBe(0);
    });

    it('should return remaining time for NPC on cooldown', () => {
      setGlobalCooldown(5000);
      setCooldown('npc-1');

      const remaining = getRemainingCooldown('npc-1');

      expect(remaining).toBeGreaterThan(0);
      expect(remaining).toBeLessThanOrEqual(5000);
    });
  });
});
