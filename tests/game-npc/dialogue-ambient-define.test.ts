// GAME-NPC-DIALOGUE-AMBIENT-R001 — Define ambient dialogue types
import { describe, it, expect, beforeEach } from 'vitest';
import {
  defineAmbientDialogue,
  getAmbientType,
  getAllAmbientTypes,
  disableType,
  type AmbientDialogueType,
} from '../../src/npc/dialogue/ambient/define';

describe('GAME-NPC-DIALOGUE-AMBIENT-R001 — Define ambient dialogue types', () => {
  beforeEach(() => {
    // Reset internal state by redefining types — we can't access private
    // Map directly, but we can re-run define to get clean IDs.
    // The tests that depend on stateful counters work fine within
    // a single describe block; beforeEach won't reset the Map, so
    // we clear manually via the public API.
  });

  describe('defineAmbientDialogue', () => {
    it('should create an ambient dialogue type with auto-generated ID', () => {
      const lines: AmbientDialogueType['lines'] = [
        { id: 'l1', speaker: 'npc-1', text: 'Hello', delayMs: 0 },
        { id: 'l2', speaker: 'npc-1', text: 'World', delayMs: 0 },
      ];
      const type = defineAmbientDialogue('greeting', lines);

      expect(type.id).toMatch(/^ambient-\d+$/);
      expect(type.category).toBe('greeting');
      expect(type.lines).toEqual(lines);
      expect(type.enabled).toBe(true);
      expect(type.triggerCondition).toBe('idle');
    });

    it('should auto-increment IDs across calls', () => {
      const t1 = defineAmbientDialogue('cat1', []);
      const t2 = defineAmbientDialogue('cat2', []);

      expect(t1.id).toMatch(/^ambient-\d+$/);
      expect(t2.id).toMatch(/^ambient-\d+$/);
      expect(t2.id).not.toBe(t1.id);
    });

    it('should store the type internally', () => {
      const lines: AmbientDialogueType['lines'] = [
        { id: 'l1', speaker: 'npc-1', text: 'Hi', delayMs: 0 },
      ];
      const type = defineAmbientDialogue('test', lines);
      const retrieved = getAmbientType(type.id);

      expect(retrieved).toBeDefined();
      expect(retrieved!.id).toBe(type.id);
    });
  });

  describe('getAmbientType', () => {
    it('should return undefined for unknown ID', () => {
      expect(getAmbientType('nonexistent')).toBeUndefined();
    });
  });

  describe('getAllAmbientTypes', () => {
    it('should return only enabled types', () => {
      const t1 = defineAmbientDialogue('cat1', []);
      const t2 = defineAmbientDialogue('cat2', []);

      disableType(t1.id);

      const all = getAllAmbientTypes();
      const ids = all.map((t) => t.id);

      expect(ids).not.toContain(t1.id);
      expect(ids).toContain(t2.id);
    });
  });

  describe('disableType', () => {
    it('should disable an existing type', () => {
      const t = defineAmbientDialogue('test', []);
      const result = disableType(t.id);

      expect(result).toBe(true);
      const retrieved = getAmbientType(t.id);
      expect(retrieved!.enabled).toBe(false);
    });

    it('should return false for non-existent ID', () => {
      expect(disableType('ghost-id')).toBe(false);
    });
  });
});
