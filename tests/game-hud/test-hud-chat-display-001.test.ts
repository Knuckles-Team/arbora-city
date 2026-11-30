// GAME-HUD-CHAT-R001 — Chat display state and message handling
// spec: GAME-HUD-CHAT-R001
import { describe, it, expect } from 'vitest';
import {
  displayChatMessage,
  createChatDisplayState,
  ChatDisplayState,
  ChatDisplayOptions,
} from '../../src/hud/chat/display';
import type { ChatMessage, ChatChannel } from '../../src/hud/types';

const now = Date.now();

describe('GAME-HUD-CHAT-R001 — Chat display state and message handling', () => {
  describe('createChatDisplayState', () => {
    it('should return initial state with empty messages', () => {
      const state = createChatDisplayState();
      expect(state.messages).toEqual([]);
      expect(state.visible).toBe(false);
      expect(state.inputText).toBe('');
      expect(state.channel).toBe('global');
      expect(state.scrollTargetIndex).toBeUndefined();
    });
  });

  describe('displayChatMessage', () => {
    let state: ChatDisplayState;

    beforeEach(() => {
      state = createChatDisplayState();
    });

    it('should add a message to the display', () => {
      const message: ChatMessage = {
        id: 'msg-1',
        sender: 'Alice',
        text: 'Hello world',
        channel: 'global',
        timestamp: now,
      };

      displayChatMessage(state, message);
      expect(state.messages).toHaveLength(1);
      expect(state.messages[0]).toEqual(message);
    });

    it('should set visible to true after displaying a message', () => {
      const message: ChatMessage = {
        id: 'msg-1',
        sender: 'Bob',
        text: 'Hey',
        channel: 'team',
        timestamp: now,
      };

      displayChatMessage(state, message);
      expect(state.visible).toBe(true);
    });

    it('should not add a message if channelFilter does not match', () => {
      const message: ChatMessage = {
        id: 'msg-1',
        sender: 'Charlie',
        text: 'Secret',
        channel: 'team',
        timestamp: now,
      };

      displayChatMessage(state, message, { channelFilter: 'global' });
      expect(state.messages).toHaveLength(0);
    });

    it('should add a message if channelFilter matches', () => {
      const message: ChatMessage = {
        id: 'msg-1',
        sender: 'Diana',
        text: 'Team update',
        channel: 'team',
        timestamp: now,
      };

      displayChatMessage(state, message, { channelFilter: 'team' });
      expect(state.messages).toHaveLength(1);
    });

    it('should trim messages when exceeding maxMessages', () => {
      for (let i = 0; i < 55; i++) {
        displayChatMessage(state, {
          id: `msg-${i}`,
          sender: `User${i}`,
          text: `Message ${i}`,
          channel: 'global',
          timestamp: now + i,
        });
      }
      expect(state.messages).toHaveLength(50);
      expect(state.messages[0].id).toBe('msg-5');
      expect(state.messages[49].id).toBe('msg-54');
    });

    it('should respect custom maxMessages', () => {
      const opts: ChatDisplayOptions = { maxHeight: 300, maxMessages: 5, showTimestamps: false };
      for (let i = 0; i < 10; i++) {
        displayChatMessage(state, {
          id: `msg-${i}`,
          sender: `U${i}`,
          text: `T${i}`,
          channel: 'global',
          timestamp: now + i,
        }, opts);
      }
      expect(state.messages).toHaveLength(5);
      expect(state.messages[0].id).toBe('msg-5');
      expect(state.messages[4].id).toBe('msg-9');
    });

    it('should append multiple messages in order', () => {
      const messages: ChatMessage[] = [
        { id: 'a', sender: 'X', text: 'first', channel: 'global', timestamp: now },
        { id: 'b', sender: 'Y', text: 'second', channel: 'global', timestamp: now + 10 },
        { id: 'c', sender: 'Z', text: 'third', channel: 'global', timestamp: now + 20 },
      ];

      messages.forEach((m) => displayChatMessage(state, m));
      expect(state.messages).toHaveLength(3);
      expect(state.messages[0].id).toBe('a');
      expect(state.messages[1].id).toBe('b');
      expect(state.messages[2].id).toBe('c');
    });

    it('should return the same state reference', () => {
      const message: ChatMessage = {
        id: 'msg-1',
        sender: 'Test',
        text: 'Hello',
        channel: 'global',
        timestamp: now,
      };
      const result = displayChatMessage(state, message);
      expect(result).toBe(state);
    });

    it('should handle messages from all channel types', () => {
      const channels: ChatChannel[] = ['global', 'team', 'proximity'];
      channels.forEach((ch, i) => {
        displayChatMessage(state, {
          id: `msg-${i}`,
          sender: `User${i}`,
          text: `Message for ${ch}`,
          channel: ch,
          timestamp: now + i,
        });
      });
      expect(state.messages).toHaveLength(3);
    });

    it('should use default maxMessages of 50 when not provided', () => {
      const opts: ChatDisplayOptions = { maxHeight: 300, showTimestamps: false };
      for (let i = 0; i < 60; i++) {
        displayChatMessage(state, {
          id: `msg-${i}`,
          sender: 'U',
          text: 'X',
          channel: 'global',
          timestamp: now + i,
        }, opts);
      }
      expect(state.messages).toHaveLength(50);
    });
  });
});
