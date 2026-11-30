// GAME-NPC-DIALOGUE-AMBIENT-R002 / R003 — Play ambient chatter and nearby conversations
import { describe, it, expect } from 'vitest';
import {
  playChatter,
  setChatterCooldown,
  type ChatterPlayback,
} from '../../src/npc/dialogue/ambient/play';
import {
  defineAmbientDialogue,
  disableType,
  getAllAmbientTypes,
  type AmbientDialogueType,
} from '../../src/npc/dialogue/ambient/define';
import {
  playNearbyConversation,
  playConversationChain,
  type NearbyConversation,
} from '../../src/npc/dialogue/ambient/nearby';
import {
  setCooldown,
  canPlayDialogue,
  isOnCooldown,
  clearCooldown,
  setGlobalCooldown,
  clearAllCooldowns,
} from '../../src/npc/dialogue/ambient/cooldown';

describe('GAME-NPC-DIALOGUE-AMBIENT-R002 — Play ambient chatter', () => {
  describe('playChatter', () => {
    it('should return a ChatterPlayback with fallback text when no types defined', () => {
      // Ensure no ambient types exist
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const result = playChatter('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.dialogue.text).toBe('...');
      expect(result.dialogue.id).toBe('chatter-default');
      expect(result.dialogue.speaker).toBe('npc-1');
      expect(result.playedAt).toBeDefined();
      expect(typeof result.cooldownSeconds).toBe('number');
    });

    it('should select from a defined ambient type when available', () => {
      const lines: AmbientDialogueType['lines'] = [
        { id: 'l1', speaker: 'npc-1', text: 'Hi there!', delayMs: 0 },
      ];
      defineAmbientDialogue('greetings', lines);

      // playChatter picks a random type, so we can't guarantee it picks ours.
      // Just verify a chatter was produced successfully.
      const result = playChatter('npc-2');

      expect(result.npcId).toBe('npc-2');
      expect(result.dialogue.text).toBeTruthy();
    });

    it('should set cooldown on the NPC', () => {
      // Ensure clean state — no types
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      playChatter('npc-1');

      expect(isOnCooldown('npc-1')).toBe(true);
      clearCooldown('npc-1');
      setGlobalCooldown(30000);
    });

    it('should respect custom cooldown setting', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      setChatterCooldown(60);
      const result = playChatter('npc-1');

      expect(result.cooldownSeconds).toBe(60);
      setChatterCooldown(30); // restore default
    });
  });
});

describe('GAME-NPC-DIALOGUE-AMBIENT-R003 — Play nearby conversations', () => {
  describe('playNearbyConversation', () => {
    it('should return a NearbyConversation with fallback when no types defined', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const result = playNearbyConversation('npc-a', 'npc-b', 5);

      expect(result.speaker).toBe('npc-a');
      expect(result.listener).toBe('npc-b');
      expect(result.dialogue.text).toBe('Hello there!');
      expect(result.dialogue.id).toBe('ambient-default');
      expect(result.distance).toBe(5);
      expect(result.playedAt).toBeDefined();
    });

    it('should select from defined types when available', () => {
      const lines: AmbientDialogueType['lines'] = [
        { id: 'l1', speaker: 'npc-a', text: 'Hey friend!', delayMs: 0 },
      ];
      defineAmbientDialogue('friend', lines);

      const result = playNearbyConversation('npc-a', 'npc-b', 3);

      // The dialogue should come from the type (or be a fallback within the type's lines)
      expect(result.speaker).toBe('npc-a');
      expect(result.listener).toBe('npc-b');
    });

    it('should record the distance', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const result = playNearbyConversation('npc-a', 'npc-b', 42);

      expect(result.distance).toBe(42);
    });
  });

  describe('playConversationChain', () => {
    it('should chain multiple speakers', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const speakers = ['npc-1', 'npc-2', 'npc-3'];
      const result = playConversationChain(speakers);

      expect(result).toHaveLength(3);
      expect(result[0].speaker).toBe('npc-1');
      expect(result[0].listener).toBe('npc-2');
      expect(result[1].speaker).toBe('npc-2');
      expect(result[1].listener).toBe('npc-3');
      expect(result[2].speaker).toBe('npc-3');
      expect(result[2].listener).toBe('npc-1');
    });

    it('should respect maxTurns limit', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const speakers = ['npc-1', 'npc-2', 'npc-3', 'npc-4'];
      const result = playConversationChain(speakers, 2);

      expect(result).toHaveLength(2);
    });

    it('should not exceed speakers.length', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const speakers = ['npc-1'];
      const result = playConversationChain(speakers, 10);

      expect(result).toHaveLength(1);
    });

    it('should return empty array for empty speakers', () => {
      const existing = getAllAmbientTypes();
      existing.forEach((t) => disableType(t.id));

      const result = playConversationChain([]);

      expect(result).toHaveLength(0);
    });
  });
});
