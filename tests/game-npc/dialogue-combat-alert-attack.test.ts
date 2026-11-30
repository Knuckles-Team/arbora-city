// GAME-NPC-DIALOGUE-COMBAT-R001 / R002 — Combat alert and attack command
import { describe, it, expect } from 'vitest';
import {
  playCombatAlert,
  type CombatAlert,
} from '../../src/npc/dialogue/combat/alert';
import {
  playAttackCommand,
  type AttackCommand,
} from '../../src/npc/dialogue/combat/attack';

describe('GAME-NPC-DIALOGUE-COMBAT-R001 — Play combat alert sound', () => {
  describe('playCombatAlert', () => {
    it('should return a CombatAlert with a random alert text', () => {
      const result = playCombatAlert('npc-1');

      expect(result.npcId).toBe('npc-1');
      expect(result.dialogue.id).toContain('combat-alert-npc-1');
      expect(result.dialogue.speaker).toBe('npc-1');
      expect(result.dialogue.audioCategory).toBe('combat');
      expect(result.volume).toBe(1.0);
      expect(result.effectiveRange).toBe(50);
      expect(result.playedAt).toBeDefined();
      expect(typeof result.playedAt).toBe('number');
    });

    it('should use custom volume and range', () => {
      const result = playCombatAlert('npc-2', 0.5, 100);

      expect(result.volume).toBe(0.5);
      expect(result.effectiveRange).toBe(100);
    });

    it('should return a valid alert text from the known set', () => {
      const validTexts = [
        'Help! Attackers!',
        'Danger! Fight!',
        'Attack detected!',
        'Enemy nearby!',
      ];
      const result = playCombatAlert('npc-1');

      expect(validTexts).toContain(result.dialogue.text);
    });

    it('should set delayMs to 0', () => {
      const result = playCombatAlert('npc-1');

      expect(result.dialogue.delayMs).toBe(0);
    });
  });
});

describe('GAME-NPC-DIALOGUE-COMBAT-R002 — Play attack command', () => {
  describe('playAttackCommand', () => {
    it('should return an AttackCommand with a random command text', () => {
      const result = playAttackCommand('npc-leader');

      expect(result.npcId).toBe('npc-leader');
      expect(result.dialogue.id).toContain('attack-cmd-npc-leader');
      expect(result.dialogue.speaker).toBe('npc-leader');
      expect(result.dialogue.audioCategory).toBe('combat');
      expect(result.targets).toEqual([]);
      expect(result.playedAt).toBeDefined();
    });

    it('should include target NPCs', () => {
      const result = playAttackCommand('npc-leader', ['npc-1', 'npc-2']);

      expect(result.targets).toEqual(['npc-1', 'npc-2']);
    });

    it('should return a valid command from the known set', () => {
      const validCommands = [
        'Attack them!',
        'Go! Get them!',
        'Strike now!',
        'Engage!',
        'Fire!',
      ];
      const result = playAttackCommand('npc-1');

      expect(validCommands).toContain(result.dialogue.text);
    });

    it('should set delayMs to 0', () => {
      const result = playAttackCommand('npc-1');

      expect(result.dialogue.delayMs).toBe(0);
    });
  });
});
