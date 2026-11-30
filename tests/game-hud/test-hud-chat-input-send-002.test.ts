// GAME-HUD-CHAT-R002 — Chat input handling
// GAME-HUD-CHAT-R003 — Chat message sending
// spec: GAME-HUD-CHAT-R002, GAME-HUD-CHAT-R003
import { describe, it, expect } from 'vitest';
import {
  acceptChatInput,
  submitChatInput,
} from '../../src/hud/chat/input';
import {
  sendChatMessage,
  sendAndDisplay,
  SendOptions,
} from '../../src/hud/chat/send';
import {
  createChatDisplayState,
  ChatDisplayState,
} from '../../src/hud/chat/display';

const now = Date.now();

describe('GAME-HUD-CHAT-R002 — Chat input handling', () => {
  let state: ChatDisplayState;

  beforeEach(() => {
    state = createChatDisplayState();
  });

  describe('acceptChatInput', () => {
    it('should append a character to inputText', () => {
      const result = acceptChatInput(state, { key: 'a', char: 'a' });
      expect(result.inputText).toBe('a');
      expect(result).toBe(state);
    });

    it('should append multiple characters', () => {
      acceptChatInput(state, { key: 'a', char: 'a' });
      acceptChatInput(state, { key: 'b', char: 'b' });
      acceptChatInput(state, { key: 'c', char: 'c' });
      expect(state.inputText).toBe('abc');
    });

    it('should handle backspace by removing last character', () => {
      acceptChatInput(state, { key: 'a', char: 'a' });
      acceptChatInput(state, { key: 'b', char: 'b' });
      acceptChatInput(state, { key: 'Backspace' });
      expect(state.inputText).toBe('a');
    });

    it('should do nothing on backspace when input is empty', () => {
      acceptChatInput(state, { key: 'Backspace' });
      expect(state.inputText).toBe('');
    });

    it('should return the state without modification on Enter', () => {
      acceptChatInput(state, { key: 'a', char: 'a' });
      const beforeInput = state.inputText;
      acceptChatInput(state, { key: 'Enter' });
      expect(state.inputText).toBe(beforeInput);
    });

    it('should ignore Enter key when input is empty', () => {
      acceptChatInput(state, { key: 'Enter' });
      expect(state.inputText).toBe('');
    });

    it('should handle special characters', () => {
      acceptChatInput(state, { key: ' ', char: ' ' });
      acceptChatInput(state, { key: '_', char: '_' });
      acceptChatInput(state, { key: '@', char: '@' });
      expect(state.inputText).toBe(' _@');
    });

    it('should handle single character with key property only', () => {
      acceptChatInput(state, { key: 'x' });
      expect(state.inputText).toBe('');
    });

    it('should process input on non-empty state', () => {
      state.inputText = 'Hello';
      acceptChatInput(state, { key: '!', char: '!' });
      expect(state.inputText).toBe('Hello!');
    });
  });

  describe('submitChatInput', () => {
    it('should return trimmed input text', () => {
      state.inputText = '  hello world  ';
      const result = submitChatInput(state);
      expect(result).toBe('hello world');
    });

    it('should clear inputText after submission', () => {
      state.inputText = 'hello';
      submitChatInput(state);
      expect(state.inputText).toBe('');
    });

    it('should return empty string for whitespace-only input', () => {
      state.inputText = '   ';
      const result = submitChatInput(state);
      expect(result).toBe('');
      expect(state.inputText).toBe('');
    });

    it('should return empty string when input is already empty', () => {
      const result = submitChatInput(state);
      expect(result).toBe('');
    });
  });
});

describe('GAME-HUD-CHAT-R003 — Chat message sending', () => {
  let state: ChatDisplayState;

  beforeEach(() => {
    state = createChatDisplayState();
  });

  describe('sendChatMessage', () => {
    it('should create a message with default global channel', () => {
      const options: SendOptions = { sender: 'Alice', text: 'Hello' };
      const msg = sendChatMessage(state, options);

      expect(msg.sender).toBe('Alice');
      expect(msg.text).toBe('Hello');
      expect(msg.channel).toBe('global');
      expect(msg.id).toBeDefined();
      expect(msg.id).toMatch(/^msg-/);
      expect(msg.timestamp).toBeDefined();
      expect(typeof msg.timestamp).toBe('number');
    });

    it('should use the specified channel', () => {
      const options: SendOptions = { sender: 'Bob', text: 'Team msg', channel: 'team' };
      const msg = sendChatMessage(state, options);

      expect(msg.channel).toBe('team');
    });

    it('should generate a unique message id', () => {
      const options: SendOptions = { sender: 'User', text: 'A' };
      const msg1 = sendChatMessage(state, options);
      const msg2 = sendChatMessage(state, { ...options, text: 'B' });

      expect(msg1.id).not.toBe(msg2.id);
    });

    it('should not modify state', () => {
      const beforeMessageCount = state.messages.length;
      sendChatMessage(state, { sender: 'Charlie', text: 'Hi' });
      expect(state.messages).toHaveLength(beforeMessageCount);
    });

    it('should handle proximity channel', () => {
      const msg = sendChatMessage(state, {
        sender: 'Dave',
        text: 'Close by',
        channel: 'proximity',
      });
      expect(msg.channel).toBe('proximity');
    });

    it('should handle empty text', () => {
      const msg = sendChatMessage(state, { sender: 'Empty', text: '' });
      expect(msg.text).toBe('');
    });

    it('should handle long sender names', () => {
      const msg = sendChatMessage(state, {
        sender: 'a'.repeat(200),
        text: 'Long name test',
      });
      expect(msg.sender.length).toBe(200);
    });

    it('should handle special characters in message', () => {
      const msg = sendChatMessage(state, {
        sender: 'Unicode',
        text: 'Hello 世界 🌍',
      });
      expect(msg.text).toBe('Hello 世界 🌍');
    });
  });

  describe('sendAndDisplay', () => {
    it('should send and add message to state', () => {
      const options: SendOptions = { sender: 'Eve', text: 'Hello world' };
      const msg = sendAndDisplay(state, options);

      expect(state.messages).toHaveLength(1);
      expect(state.messages[0]).toEqual(msg);
    });

    it('should add multiple messages', () => {
      sendAndDisplay(state, { sender: 'A', text: '1' });
      sendAndDisplay(state, { sender: 'B', text: '2' });
      sendAndDisplay(state, { sender: 'C', text: '3' });

      expect(state.messages).toHaveLength(3);
      expect(state.messages[0].sender).toBe('A');
      expect(state.messages[1].sender).toBe('B');
      expect(state.messages[2].sender).toBe('C');
    });

    it('should return the created message', () => {
      const options: SendOptions = { sender: 'Frank', text: 'Test' };
      const msg = sendAndDisplay(state, options);

      expect(msg.sender).toBe('Frank');
      expect(msg.text).toBe('Test');
      expect(msg.channel).toBe('global');
    });

    it('should use the specified channel', () => {
      sendAndDisplay(state, {
        sender: 'Grace',
        text: 'Team chat',
        channel: 'team',
      });
      expect(state.messages[0].channel).toBe('team');
    });

    it('should include timestamp', () => {
      sendAndDisplay(state, { sender: 'Hank', text: 'Time test' });
      expect(state.messages[0].timestamp).toBeGreaterThan(0);
    });

    it('should return the state reference', () => {
      const msg = sendAndDisplay(state, { sender: 'Iris', text: 'Chain' });
      expect(msg).toBeTypeOf('object');
      expect(msg.sender).toBe('Iris');
    });
  });
});
