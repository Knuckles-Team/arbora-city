// GAME-HUD-CHAT-DISPLAY-R002 — Format chat messages by source
// GAME-HUD-CHAT-DISPLAY-R003 — Chat display history
// GAME-HUD-CHAT-DISPLAY-R004 — Chat log scrolling
// spec: GAME-HUD-CHAT-DISPLAY-R002, GAME-HUD-CHAT-DISPLAY-R003, GAME-HUD-CHAT-DISPLAY-R004
import { describe, it, expect } from 'vitest';
import {
  formatChatMessageBySource,
  getChatSourceColor,
  FormatOptions,
} from '../../src/hud/chat-display/format';
import {
  storeChatMessage,
  searchChatHistory,
  getMessagesInRange,
  getRecentMessages,
  HistoryOptions,
} from '../../src/hud/chat-display/history';
import {
  scrollChatLog,
  pageUp,
  pageDown,
  ScrollOptions,
} from '../../src/hud/chat-display/scroll';
import type { ChatMessage, ChatSource } from '../../src/hud/types';

const now = Date.now();

function makeMessage(
  id: string,
  sender: string,
  text: string,
  channel = 'global',
  ts?: number,
): ChatMessage {
  return { id, sender, text, channel, timestamp: ts ?? now };
}

// ── GAME-HUD-CHAT-DISPLAY-R002 — Format by source ────────────────────

describe('GAME-HUD-CHAT-DISPLAY-R002 — Format chat messages by source', () => {
  const msg: ChatMessage = {
    id: 'm1',
    sender: 'Alice',
    text: 'Hello world',
    channel: 'global',
    timestamp: now,
  };

  describe('formatChatMessageBySource', () => {
    it('should format global messages with [Global] prefix', () => {
      const result = formatChatMessageBySource(msg, 'global');
      expect(result).toBe('[Global] Alice: Hello world');
    });

    it('should format say messages with [Say] prefix and OOC', () => {
      const result = formatChatMessageBySource(msg, 'say');
      expect(result).toBe('[Say] OOC Alice: Hello world');
    });

    it('should format team messages with [Team] prefix', () => {
      const result = formatChatMessageBySource(msg, 'team');
      expect(result).toBe('[Team] (Alice) Hello world');
    });

    it('should omit sender when showSender is false', () => {
      const opts: FormatOptions = { source: 'global', showSender: false };
      const result = formatChatMessageBySource(msg, 'global', opts);
      expect(result).toBe('[Global] Hello world');
    });

    it('should omit sender for say source when showSender is false', () => {
      const opts: FormatOptions = { source: 'say', showSender: false };
      const result = formatChatMessageBySource(msg, 'say', opts);
      expect(result).toBe('[Say] OOC Hello world');
    });

    it('should omit sender for team source when showSender is false', () => {
      const opts: FormatOptions = { source: 'team', showSender: false };
      const result = formatChatMessageBySource(msg, 'team', opts);
      expect(result).toBe('[Team] Hello world');
    });

    it('should use custom prefix', () => {
      const opts: FormatOptions = {
        source: 'global',
        showSender: true,
        prefix: '>> ',
      };
      const result = formatChatMessageBySource(msg, 'global', opts);
      expect(result).toBe('>> Alice: Hello world');
    });

    it('should handle sender with no text', () => {
      const noText: ChatMessage = { ...msg, text: '' };
      const result = formatChatMessageBySource(noText, 'global');
      expect(result).toBe('[Global] Alice: ');
    });

    it('should handle text with no sender', () => {
      const noSender: ChatMessage = { ...msg, sender: '' };
      const result = formatChatMessageBySource(noSender, 'global');
      expect(result).toBe('[Global] : Hello world');
    });

    it('should handle both no sender and no text', () => {
      const empty: ChatMessage = { ...msg, sender: '', text: '' };
      const result = formatChatMessageBySource(empty, 'global');
      expect(result).toBe('[Global] : ');
    });

    it('should return color for known sources', () => {
      const sources: ChatSource[] = ['global', 'say', 'team'];
      sources.forEach((src) => {
        const color = getChatSourceColor(src);
        expect(color.r).toBeTypeOf('number');
        expect(color.g).toBeTypeOf('number');
        expect(color.b).toBeTypeOf('number');
      });
    });
  });

  describe('getChatSourceColor', () => {
    it('should return white-gray for global', () => {
      const color = getChatSourceColor('global');
      expect(color).toEqual({ r: 200, g: 200, b: 200 });
    });

    it('should return blue-purple for say', () => {
      const color = getChatSourceColor('say');
      expect(color).toEqual({ r: 150, g: 150, b: 255 });
    });

    it('should return green for team', () => {
      const color = getChatSourceColor('team');
      expect(color).toEqual({ r: 100, g: 200, b: 100 });
    });
  });
});

// ── GAME-HUD-CHAT-DISPLAY-R003 — History ─────────────────────────────

describe('GAME-HUD-CHAT-DISPLAY-R003 — Chat display history', () => {
  describe('storeChatMessage', () => {
    it('should add a message to history', () => {
      const history: ChatMessage[] = [];
      const msg = makeMessage('m1', 'A', 'Hello');
      const result = storeChatMessage(history, msg);
      expect(result).toHaveLength(1);
      expect(result[0]).toEqual(msg);
    });

    it('should trim history when exceeding maxMessages', () => {
      const history: ChatMessage[] = [];
      const opts: HistoryOptions = { maxMessages: 3 };
      for (let i = 0; i < 5; i++) {
        storeChatMessage(history, makeMessage(`m${i}`, `U${i}`, `T${i}`), opts);
      }
      expect(history).toHaveLength(3);
      expect(history[0].id).toBe('m2');
      expect(history[2].id).toBe('m4');
    });

    it('should use default maxMessages of 200', () => {
      const history: ChatMessage[] = [];
      for (let i = 0; i < 150; i++) {
        storeChatMessage(history, makeMessage(`m${i}`, 'U', 'T'));
      }
      expect(history).toHaveLength(150);
    });

    it('should return the same history array', () => {
      const history: ChatMessage[] = [];
      const msg = makeMessage('m1', 'A', 'Hi');
      expect(storeChatMessage(history, msg)).toBe(history);
    });

    it('should handle maxMessages of 0 by trimming all', () => {
      const history: ChatMessage[] = [];
      const opts: HistoryOptions = { maxMessages: 0 };
      storeChatMessage(history, makeMessage('m1', 'A', 'Hi'), opts);
      expect(history).toHaveLength(0);
    });
  });

  describe('searchChatHistory', () => {
    it('should find messages matching text', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', 'Hello world'),
        makeMessage('m2', 'B', 'Goodbye'),
        makeMessage('m3', 'C', 'Hello again'),
      ];
      const results = searchChatHistory(history, 'Hello');
      expect(results).toHaveLength(2);
    });

    it('should find messages matching sender', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'Alice', 'Hi'),
        makeMessage('m2', 'Bob', 'Hello'),
        makeMessage('m3', 'Alice', 'Bye'),
      ];
      const results = searchChatHistory(history, 'Alice');
      expect(results).toHaveLength(2);
    });

    it('should be case-insensitive', () => {
      const history: ChatMessage[] = [makeMessage('m1', 'A', 'HELLO')];
      const results = searchChatHistory(history, 'hello');
      expect(results).toHaveLength(1);
    });

    it('should return empty for no match', () => {
      const history: ChatMessage[] = [makeMessage('m1', 'A', 'Hi')];
      expect(searchChatHistory(history, 'xyz')).toHaveLength(0);
    });

    it('should handle empty history', () => {
      expect(searchChatHistory([], 'test')).toHaveLength(0);
    });

    it('should find partial matches', () => {
      const history: ChatMessage[] = [makeMessage('m1', 'A', 'The quick brown')];
      const results = searchChatHistory(history, 'quick');
      expect(results).toHaveLength(1);
    });
  });

  describe('getMessagesInRange', () => {
    it('should return messages within time range', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', 'Early', 'global', now - 2000),
        makeMessage('m2', 'B', 'Middle', 'global', now - 1000),
        makeMessage('m3', 'C', 'Late', 'global', now),
      ];
      const results = getMessagesInRange(history, now - 1500, now + 1000);
      expect(results).toHaveLength(2);
    });

    it('should include messages at exact boundaries', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', 'At from', now),
        makeMessage('m2', 'B', 'At to', now + 100),
        makeMessage('m3', 'C', 'Between', now + 50),
      ];
      const results = getMessagesInRange(history, now, now + 100);
      expect(results).toHaveLength(3);
    });

    it('should return empty when no messages in range', () => {
      const history: ChatMessage[] = [makeMessage('m1', 'A', 'Hi', 'global', now)];
      const results = getMessagesInRange(history, now + 1000, now + 2000);
      expect(results).toHaveLength(0);
    });

    it('should handle empty history', () => {
      const results = getMessagesInRange([], 0, 100);
      expect(results).toHaveLength(0);
    });
  });

  describe('getRecentMessages', () => {
    it('should return last N messages', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', '1'),
        makeMessage('m2', 'B', '2'),
        makeMessage('m3', 'C', '3'),
        makeMessage('m4', 'D', '4'),
        makeMessage('m5', 'E', '5'),
      ];
      const recent = getRecentMessages(history, 3);
      expect(recent).toHaveLength(3);
      expect(recent[0].id).toBe('m3');
      expect(recent[2].id).toBe('m5');
    });

    it('should return all when count exceeds length', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', '1'),
        makeMessage('m2', 'B', '2'),
      ];
      const recent = getRecentMessages(history, 10);
      expect(recent).toHaveLength(2);
    });

    it('should return empty for empty history', () => {
      const recent = getRecentMessages([], 5);
      expect(recent).toHaveLength(0);
    });

    it('should return last message when count is 1', () => {
      const history: ChatMessage[] = [
        makeMessage('m1', 'A', '1'),
        makeMessage('m2', 'B', '2'),
      ];
      const recent = getRecentMessages(history, 1);
      expect(recent).toHaveLength(1);
      expect(recent[0].id).toBe('m2');
    });
  });
});

// ── GAME-HUD-CHAT-DISPLAY-R004 — Chat log scrolling ──────────────────

describe('GAME-HUD-CHAT-DISPLAY-R004 — Chat log scrolling', () => {
  const messages: ChatMessage[] = [
    makeMessage('m1', 'A', '1'),
    makeMessage('m2', 'B', '2'),
    makeMessage('m3', 'C', '3'),
    makeMessage('m4', 'D', '4'),
    makeMessage('m5', 'E', '5'),
    makeMessage('m6', 'F', '6'),
    makeMessage('m7', 'G', '7'),
    makeMessage('m8', 'H', '8'),
    makeMessage('m9', 'I', '9'),
    makeMessage('m10', 'J', '10'),
  ];

  describe('scrollChatLog', () => {
    it('should show last maxVisible messages', () => {
      const result = scrollChatLog(messages, { maxVisible: 5, autoScroll: true });
      expect(result.visible).toHaveLength(5);
      expect(result.visible[0].id).toBe('m6');
      expect(result.visible[4].id).toBe('m10');
    });

    it('should set scrollTop based on messages', () => {
      const result = scrollChatLog(messages, { maxVisible: 5, autoScroll: true });
      expect(result.scrollTop).toBe(5);
    });

    it('should show all messages when fewer than maxVisible', () => {
      const small: ChatMessage[] = [makeMessage('m1', 'A', '1')];
      const result = scrollChatLog(small, { maxVisible: 10, autoScroll: true });
      expect(result.visible).toHaveLength(1);
      expect(result.visible[0].id).toBe('m1');
    });

    it('should return scrollTop 0 when autoScroll is false', () => {
      const result = scrollChatLog(messages, { maxVisible: 5, autoScroll: false });
      expect(result.scrollTop).toBe(0);
    });

    it('should use defaults when options is undefined', () => {
      const result = scrollChatLog(messages);
      expect(result.visible).toHaveLength(5);
      expect(result.scrollTop).toBe(5);
    });

    it('should handle empty messages', () => {
      const result = scrollChatLog([], { maxVisible: 10, autoScroll: true });
      expect(result.visible).toHaveLength(0);
      expect(result.scrollTop).toBe(0);
    });

    it('should return a new visible array each time', () => {
      const r1 = scrollChatLog(messages, { maxVisible: 3 });
      const r2 = scrollChatLog(messages, { maxVisible: 3 });
      expect(r1.visible).not.toBe(r2.visible);
    });
  });

  describe('pageUp', () => {
    it('should go to previous page', () => {
      const result = pageUp(messages, 1, 5);
      expect(result.page).toBe(0);
      expect(result.visible).toHaveLength(5);
      expect(result.visible[0].id).toBe('m1');
    });

    it('should stay at page 0 when already there', () => {
      const result = pageUp(messages, 0, 5);
      expect(result.page).toBe(0);
    });

    it('should clamp start index', () => {
      const result = pageUp(messages, 10, 5);
      expect(result.page).toBe(0);
    });

    it('should handle empty messages', () => {
      const result = pageUp([], 0, 5);
      expect(result.page).toBe(0);
      expect(result.visible).toHaveLength(0);
    });
  });

  describe('pageDown', () => {
    it('should go to next page', () => {
      const result = pageDown(messages, 0, 5);
      expect(result.page).toBe(1);
      expect(result.visible).toHaveLength(5);
      expect(result.visible[0].id).toBe('m6');
    });

    it('should stay at max page when at end', () => {
      const maxPage = Math.ceil(messages.length / 5) - 1;
      const result = pageDown(messages, maxPage, 5);
      expect(result.page).toBe(maxPage);
    });

    it('should handle single page', () => {
      const result = pageDown(messages, 0, 20);
      expect(result.page).toBe(0);
    });

    it('should handle empty messages', () => {
      const result = pageDown([], 0, 5);
      expect(result.page).toBe(0);
      expect(result.visible).toHaveLength(0);
    });

    it('should clamp to max page', () => {
      const result = pageDown(messages, 100, 5);
      const maxPage = Math.ceil(messages.length / 5) - 1;
      expect(result.page).toBe(maxPage);
    });
  });
});
