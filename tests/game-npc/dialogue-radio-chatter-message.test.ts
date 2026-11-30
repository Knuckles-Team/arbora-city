// GAME-NPC-DIALOGUE-RADIO-R002 / R003 — Radio chatter and messages
import { describe, it, expect } from 'vitest';
import {
  playRadioChatter,
  type RadioChatter,
} from '../../src/npc/dialogue/radio/chatter';
import {
  sendMessage,
  type RadioMessage,
} from '../../src/npc/dialogue/radio/message';
import { defineRadioType, type RadioType, getAllRadioTypes } from '../../src/npc/dialogue/radio/define';

describe('GAME-NPC-DIALOGUE-RADIO-R002 — Play radio chatter', () => {
  describe('playRadioChatter', () => {
    it('should use the first available radio type when defined', () => {
      defineRadioType('Military', 156.8, 200, false, 0.2);

      const result = playRadioChatter('npc-2');

      expect(result.radioType).toMatch(/^radio-/);
      expect(result.frequency).toBe(156.8);
      expect(result.staticLevel).toBe(0.2);
    });

    it('should return a valid radio chatter text', () => {
      defineRadioType('ChatRadio', 100, 100);
      const validMessages = [
        'Base, this is unit one.',
        'Copy that, moving in.',
        'Over and out.',
        'Roger that.',
        'Copy copy.',
        'Acknowledged.',
        'Standing by.',
      ];
      const result = playRadioChatter('npc-1');

      expect(validMessages).toContain(result.dialogue.text);
    });

    it('should set audioCategory to radio', () => {
      defineRadioType('CategoryTest', 100, 100);
      const result = playRadioChatter('npc-1');

      expect(result.dialogue.audioCategory).toBe('radio');
    });

    it('should set delayMs to 500', () => {
      defineRadioType('DelayTest', 100, 100);
      const result = playRadioChatter('npc-1');

      expect(result.dialogue.delayMs).toBe(500);
    });

    it('should include npcId in dialogue id', () => {
      defineRadioType('NpcRadio', 100, 100);
      const result = playRadioChatter('npc-42');

      expect(result.dialogue.id).toContain('npc-42');
      expect(result.dialogue.speaker).toBe('npc-42');
      expect(result.npcId).toBe('npc-42');
    });

    it('should record receivedAt timestamp', () => {
      defineRadioType('TimeTest', 100, 100);
      const result = playRadioChatter('npc-1');

      expect(result.receivedAt).toBeDefined();
      expect(typeof result.receivedAt).toBe('number');
    });

    it('should use specific radio by ID when provided', () => {
      defineRadioType('Specific', 450.5, 300, false, 0.3);
      const specificRadio = getAllRadioTypes().find((r) => r.name === 'Specific');

      if (specificRadio) {
        const result = playRadioChatter('npc-1', specificRadio.id);

        expect(result.radioType).toBe(specificRadio.id);
        expect(result.frequency).toBe(450.5);
        expect(result.staticLevel).toBe(0.3);
      }
    });
  });
});

describe('GAME-NPC-DIALOGUE-RADIO-R003 — Send radio message', () => {
  describe('sendMessage', () => {
    it('should find NPCs within range and return a RadioMessage', () => {
      const origin = { x: 0, y: 0, z: 0 };
      const positions = new Map<string, { x: number; y: number; z: number }>();
      positions.set('npc-1', { x: 10, y: 0, z: 0 }); // within default range
      positions.set('npc-2', { x: 200, y: 0, z: 0 }); // likely outside default range

      const result = sendMessage('sender', 'Hello', origin, positions, 156.8);

      expect(result.senderId).toBe('sender');
      expect(result.message).toBe('Hello');
      expect(result.frequency).toBe(156.8);
      expect(result.recipientIds).toContain('npc-1');
    });

    it('should exclude the sender from recipients', () => {
      const origin = { x: 0, y: 0, z: 0 };
      const positions = new Map<string, { x: number; y: number; z: number }>();
      positions.set('sender', { x: 0, y: 0, z: 0 });

      const result = sendMessage('sender', 'Test', origin, positions, 156.8);

      expect(result.recipientIds).not.toContain('sender');
    });

    it('should exclude NPCs at distance 0', () => {
      const origin = { x: 0, y: 0, z: 0 };
      const positions = new Map<string, { x: number; y: number; z: number }>();
      positions.set('npc-close', { x: 0, y: 0, z: 0 });

      const result = sendMessage('sender', 'Test', origin, positions, 156.8);

      expect(result.recipientIds).not.toContain('npc-close');
    });

    it('should return empty recipients when no NPCs in range', () => {
      const origin = { x: 0, y: 0, z: 0 };
      const positions = new Map<string, { x: number; y: number; z: number }>();

      const result = sendMessage('sender', 'Test', origin, positions, 156.8);

      expect(result.recipientIds).toHaveLength(0);
    });

    it('should use fallback range when no radio found for frequency', () => {
      const origin = { x: 0, y: 0, z: 0 };
      const positions = new Map<string, { x: number; y: number; z: number }>();
      positions.set('npc-1', { x: 50, y: 0, z: 0 });
      positions.set('npc-2', { x: 500, y: 0, z: 0 });

      const result = sendMessage('sender', 'Test', origin, positions, 999);

      // 999 won't match any defined radio, fallback range = 100
      expect(result.recipientIds).toContain('npc-1');
      expect(result.recipientIds).not.toContain('npc-2');
    });
  });
});
