// GAME-NPC-DIALOGUE-COMBAT-R003 / R004 / R005 — Retreat, banter, death
import { describe, it, expect } from 'vitest';
import {
  playRetreatCall,
  type RetreatCall,
} from '../../src/npc/dialogue/combat/retreat';
import {
  playCombatBanter,
  type CombatBanter,
} from '../../src/npc/dialogue/combat/banter';
import {
  playDeathCry,
  type DeathCry,
} from '../../src/npc/dialogue/combat/death';

describe('GAME-NPC-DIALOGUE-COMBAT-R003 — Play retreat call', () => {
  describe('playRetreatCall', () => {
    it('should return a RetreatCall with a random call text', () => {
      const result = playRetreatCall('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.dialogue.id).toContain('retreat-npc-1');
      expect(result.dialogue.speaker).toBe('npc-1');
      expect(result.dialogue.audioCategory).toBe('combat');
      expect(result.retreatTo).toBeNull();
      expect(result.playedAt).toBeDefined();
    });

    it('should include retreat target when provided', () => {
      const target = { x: 10, y: 20 };
      const result = playRetreatCall('npc-2', target);

      expect(result.retreatTo).toEqual(target);
    });

    it('should return a valid call from the known set', () => {
      const validCalls = [
        'Fall back!',
        'Retreat! Now!',
        'Move back!',
        'Pull back!',
      ];
      const result = playRetreatCall('npc-1');

      expect(validCalls).toContain(result.dialogue.text);
    });

    it('should set delayMs to 0', () => {
      const result = playRetreatCall('npc-1');

      expect(result.dialogue.delayMs).toBe(0);
    });
  });
});

describe('GAME-NPC-DIALOGUE-COMBAT-R004 — Play combat banter', () => {
  describe('playCombatBanter', () => {
    it('should return a CombatBanter with a random banter text', () => {
      const result = playCombatBanter('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.dialogue.id).toContain('banter-npc-1');
      expect(result.dialogue.speaker).toBe('npc-1');
      expect(result.dialogue.audioCategory).toBe('combat');
      expect(result.playedAt).toBeDefined();
    });

    it('should return a valid banter from the known set', () => {
      const validBanter = [
        'Watch out!',
        'Got one!',
        'Nice hit!',
        'They\'re coming!',
        'Hold the line!',
        'Flank left!',
        'Cover me!',
        'I\'m hit!',
        'One more!',
        'Take that!',
      ];
      const result = playCombatBanter('npc-1');

      expect(validBanter).toContain(result.dialogue.text);
    });

    it('should set delayMs to 0', () => {
      const result = playCombatBanter('npc-1');

      expect(result.dialogue.delayMs).toBe(0);
    });
  });
});

describe('GAME-NPC-DIALOGUE-COMBAT-R005 — Play death cry', () => {
  describe('playDeathCry', () => {
    it('should return a DeathCry with a random cry text', () => {
      const result = playDeathCry('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.dialogue.id).toContain('death-npc-1');
      expect(result.dialogue.speaker).toBe('npc-1');
      expect(result.dialogue.audioCategory).toBe('combat');
      expect(result.volume).toBe(1.0);
      expect(result.playedAt).toBeDefined();
    });

    it('should accept custom volume', () => {
      const result = playDeathCry('npc-2', 0.8);

      expect(result.volume).toBe(0.8);
    });

    it('should return a valid cry from the known set', () => {
      const validCries = ['Ahhh!', 'Nooo...', 'Ghh...', '*gasp*', 'Help...'];
      const result = playDeathCry('npc-1');

      expect(validCries).toContain(result.dialogue.text);
    });

    it('should set delayMs to 0', () => {
      const result = playDeathCry('npc-1');

      expect(result.dialogue.delayMs).toBe(0);
    });
  });
});
