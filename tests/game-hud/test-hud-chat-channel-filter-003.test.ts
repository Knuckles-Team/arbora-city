// GAME-HUD-CHAT-R004 — Chat channel management
// GAME-HUD-CHAT-R005 — Chat history storage
// GAME-HUD-CHAT-R006 — Chat filtering
// GAME-HUD-CHAT-R007 — Chat name formatting
// GAME-HUD-CHAT-R008 — Chat auto-scroll
// spec: GAME-HUD-CHAT-R004, GAME-HUD-CHAT-R005, GAME-HUD-CHAT-R006, GAME-HUD-CHAT-R007, GAME-HUD-CHAT-R008
import { describe, it, expect } from 'vitest';
import {
  switchChatChannel,
  getCurrentChannel,
  ChannelOptions,
} from '../../src/hud/chat/channel';
import {
  storeChatMessage,
  getChatHistoryPage,
  searchChatHistory,
  ChatHistory,
} from '../../src/hud/chat/history';
import {
  filterChatMessages,
  isMessageFiltered,
  FilterOptions,
} from '../../src/hud/chat/filter';
import {
  showSenderName,
  formatMessageWithSender,
  NameOptions,
} from '../../src/hud/chat/name';
import {
  autoScrollChat,
  scrollToMessage,
  ScrollOptions,
} from '../../src/hud/chat/scroll';
import {
  createChatDisplayState,
  ChatDisplayState,
} from '../../src/hud/chat/display';
import type { ChatMessage, ChatChannel } from '../../src/hud/types';

const now = Date.now();

// ── Helper: create a history ──────────────────────────────────────────
function makeHistory(capacity: number): ChatHistory {
  return { entries: [], capacity };
}

// ── Helper: create test messages ──────────────────────────────────────
function makeMessage(
  id: string,
  sender: string,
  text: string,
  channel: ChatChannel = 'global',
  ts?: number,
): ChatMessage {
  return { id, sender, text, channel, timestamp: ts ?? now };
}

// ── GAME-HUD-CHAT-R004 — Channel management ──────────────────────────

describe('GAME-HUD-CHAT-R004 — Chat channel management', () => {
  let state: ChatDisplayState;

  beforeEach(() => {
    state = createChatDisplayState();
  });

  describe('switchChatChannel', () => {
    it('should switch from global to team', () => {
      const opts: ChannelOptions = { channel: 'team' };
      switchChatChannel(state, opts);
      expect(state.channel).toBe('team');
    });

    it('should switch from global to proximity', () => {
      const opts: ChannelOptions = { channel: 'proximity' };
      switchChatChannel(state, opts);
      expect(state.channel).toBe('proximity');
    });

    it('should switch from team to global', () => {
      state.channel = 'team';
      switchChatChannel(state, { channel: 'global' });
      expect(state.channel).toBe('global');
    });

    it('should switch between team and proximity', () => {
      state.channel = 'team';
      switchChatChannel(state, { channel: 'proximity' });
      expect(state.channel).toBe('proximity');
      switchChatChannel(state, { channel: 'team' });
      expect(state.channel).toBe('team');
    });

    it('should return the same state reference', () => {
      const opts: ChannelOptions = { channel: 'proximity' };
      expect(switchChatChannel(state, opts)).toBe(state);
    });

    it('should work after messages are added', () => {
      state.messages.push(makeMessage('m1', 'A', 'hello'));
      switchChatChannel(state, { channel: 'team' });
      expect(state.channel).toBe('team');
      expect(state.messages).toHaveLength(1);
    });
  });

  describe('getCurrentChannel', () => {
    it('should return the current channel', () => {
      switchChatChannel(state, { channel: 'team' });
      expect(getCurrentChannel(state)).toBe('team');
    });

    it('should return global by default', () => {
      expect(getCurrentChannel(state)).toBe('global');
    });
  });
});

// ── GAME-HUD-CHAT-R005 — History storage ─────────────────────────────

describe('GAME-HUD-CHAT-R005 — Chat history storage', () => {
  describe('storeChatMessage', () => {
    it('should add a message to history', () => {
      const history = makeHistory(20);
      const msg = makeMessage('h1', 'A', 'Hello');
      storeChatMessage(history, msg);
      expect(history.entries).toHaveLength(1);
      expect(history.entries[0]).toEqual(msg);
    });

    it('should trim entries when exceeding capacity', () => {
      const history = makeHistory(3);
      for (let i = 0; i < 5; i++) {
        storeChatMessage(history, makeMessage(`h${i}`, `U${i}`, `Msg ${i}`));
      }
      expect(history.entries).toHaveLength(3);
      expect(history.entries[0].id).toBe('h2');
      expect(history.entries[2].id).toBe('h4');
    });

    it('should return the same history reference', () => {
      const history = makeHistory(10);
      expect(storeChatMessage(history, makeMessage('h1', 'A', 'Hi'))).toBe(history);
    });

    it('should keep exactly capacity entries', () => {
      const history = makeHistory(5);
      for (let i = 0; i < 5; i++) {
        storeChatMessage(history, makeMessage(`h${i}`, 'U', 'X'));
      }
      expect(history.entries).toHaveLength(5);
    });

    it('should keep message when capacity is 0 (slice(-0) returns all in JS)', () => {
      // slice(-0) in JS returns the full array, not empty
      const history = makeHistory(0);
      storeChatMessage(history, makeMessage('h1', 'A', 'Hi'));
      // The implementation does slice(-capacity), and slice(-0) === slice(0) === full array
      expect(history.entries).toHaveLength(1);
    });

    it('should preserve insertion order', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('h1', 'A', '1'));
      storeChatMessage(history, makeMessage('h2', 'B', '2'));
      storeChatMessage(history, makeMessage('h3', 'C', '3'));
      expect(history.entries[0].id).toBe('h1');
      expect(history.entries[1].id).toBe('h2');
      expect(history.entries[2].id).toBe('h3');
    });
  });

  describe('getChatHistoryPage', () => {
    it('should return first page of messages', () => {
      const history = makeHistory(10);
      for (let i = 0; i < 10; i++) {
        storeChatMessage(history, makeMessage(`m${i}`, `U${i}`, `Text ${i}`));
      }
      const page = getChatHistoryPage(history, 1, 5);
      expect(page).toHaveLength(5);
      expect(page[0].id).toBe('m0');
      expect(page[4].id).toBe('m4');
    });

    it('should return second page', () => {
      const history = makeHistory(10);
      for (let i = 0; i < 10; i++) {
        storeChatMessage(history, makeMessage(`m${i}`, `U${i}`, `T${i}`));
      }
      const page = getChatHistoryPage(history, 2, 5);
      expect(page).toHaveLength(5);
      expect(page[0].id).toBe('m5');
      expect(page[4].id).toBe('m9');
    });

    it('should return empty array for out-of-range page', () => {
      const history = makeHistory(5);
      const page = getChatHistoryPage(history, 10, 5);
      expect(page).toHaveLength(0);
    });

    it('should handle page size larger than history', () => {
      const history = makeHistory(3);
      storeChatMessage(history, makeMessage('m0', 'A', 'a'));
      storeChatMessage(history, makeMessage('m1', 'B', 'b'));
      const page = getChatHistoryPage(history, 1, 10);
      expect(page).toHaveLength(2);
    });

    it('should handle single message', () => {
      const history = makeHistory(1);
      storeChatMessage(history, makeMessage('single', 'A', 'only'));
      const page = getChatHistoryPage(history, 1, 5);
      expect(page).toHaveLength(1);
      expect(page[0].id).toBe('single');
    });

    it('should handle empty history', () => {
      const history = makeHistory(0);
      const page = getChatHistoryPage(history, 1, 10);
      expect(page).toHaveLength(0);
    });
  });

  describe('searchChatHistory', () => {
    it('should find messages by keyword in text', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('m1', 'A', 'Hello world'));
      storeChatMessage(history, makeMessage('m2', 'B', 'Goodbye'));
      storeChatMessage(history, makeMessage('m3', 'C', 'Hello there'));

      const results = searchChatHistory(history, 'Hello');
      expect(results).toHaveLength(2);
      expect(results[0].id).toBe('m1');
      expect(results[1].id).toBe('m3');
    });

    it('should find messages by keyword in sender', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('m1', 'Alice', 'Hi'));
      storeChatMessage(history, makeMessage('m2', 'Bob', 'Hello'));
      storeChatMessage(history, makeMessage('m3', 'Alice', 'Bye'));

      const results = searchChatHistory(history, 'Alice');
      expect(results).toHaveLength(2);
    });

    it('should be case-insensitive', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('m1', 'A', 'HELLO WORLD'));

      const results = searchChatHistory(history, 'hello');
      expect(results).toHaveLength(1);
    });

    it('should return empty for no match', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('m1', 'A', 'Hello'));
      expect(searchChatHistory(history, 'xyz')).toHaveLength(0);
    });

    it('should handle empty history', () => {
      const history = makeHistory(0);
      expect(searchChatHistory(history, 'test')).toHaveLength(0);
    });

    it('should find partial matches', () => {
      const history = makeHistory(10);
      storeChatMessage(history, makeMessage('m1', 'A', 'The quick brown fox'));

      const results = searchChatHistory(history, 'quick');
      expect(results).toHaveLength(1);
    });
  });
});

// ── GAME-HUD-CHAT-R006 — Chat filtering ──────────────────────────────

describe('GAME-HUD-CHAT-R006 — Chat filtering', () => {
  const messages: ChatMessage[] = [
    makeMessage('m1', 'Alice', 'Hello everyone', 'global'),
    makeMessage('m2', 'Bob', 'Team strategy', 'team'),
    makeMessage('m3', 'Charlie', 'Proximity msg', 'proximity'),
    makeMessage('m4', 'Dave', 'Global greeting', 'global'),
    makeMessage('m5', 'Eve', 'Team help', 'team'),
  ];

  describe('filterChatMessages', () => {
    it('should filter by channel', () => {
      const filtered = filterChatMessages(messages, { channel: 'team' });
      expect(filtered).toHaveLength(2);
      filtered.forEach((m) => expect(m.channel).toBe('team'));
    });

    it('should filter by sender', () => {
      const filtered = filterChatMessages(messages, { sender: 'Alice' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].sender).toBe('Alice');
    });

    it('should filter by keyword', () => {
      const filtered = filterChatMessages(messages, { keyword: 'Team' });
      expect(filtered).toHaveLength(2);
    });

    it('should filter by excludeKeywords', () => {
      const filtered = filterChatMessages(messages, {
        excludeKeywords: ['strategy', 'help'],
      });
      expect(filtered).toHaveLength(3);
      filtered.forEach((m) => {
        expect(m.text).not.toMatch(/strategy|help/i);
      });
    });

    it('should combine multiple filters', () => {
      const filtered = filterChatMessages(messages, {
        channel: 'global',
        sender: 'Alice',
      });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('m1');
    });

    it('should return all messages with no filter', () => {
      const filtered = filterChatMessages(messages, {});
      expect(filtered).toHaveLength(5);
    });

    it('should be case-insensitive for keyword filter', () => {
      const filtered = filterChatMessages(messages, { keyword: 'HELLO' });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe('m1');
    });

    it('should be case-insensitive for excludeKeywords', () => {
      const filtered = filterChatMessages(messages, {
        excludeKeywords: ['STRATEGY'],
      });
      expect(filtered).toHaveLength(4);
    });

    it('should return empty when no messages match', () => {
      const filtered = filterChatMessages(messages, { sender: 'Unknown' });
      expect(filtered).toHaveLength(0);
    });
  });

  describe('isMessageFiltered', () => {
    it('should return true when message does not match channel', () => {
      const msg = makeMessage('m1', 'A', 'Hello', 'global');
      expect(isMessageFiltered(msg, { channel: 'team' })).toBe(true);
    });

    it('should return false when message matches channel', () => {
      const msg = makeMessage('m1', 'A', 'Hello', 'team');
      expect(isMessageFiltered(msg, { channel: 'team' })).toBe(false);
    });

    it('should return true when message does not match sender', () => {
      const msg = makeMessage('m1', 'Alice', 'Hello', 'global');
      expect(isMessageFiltered(msg, { sender: 'Bob' })).toBe(true);
    });

    it('should return true when message does not contain keyword', () => {
      const msg = makeMessage('m1', 'A', 'Hello world', 'global');
      expect(isMessageFiltered(msg, { keyword: 'goodbye' })).toBe(true);
    });

    it('should return true when message contains excluded keyword', () => {
      const msg = makeMessage('m1', 'A', 'Bad word here', 'global');
      expect(isMessageFiltered(msg, { excludeKeywords: ['bad word'] })).toBe(true);
    });

    it('should return false when message passes all filters', () => {
      const msg = makeMessage('m1', 'Alice', 'Hello team', 'team');
      expect(
        isMessageFiltered(msg, {
          channel: 'team',
          sender: 'Alice',
          keyword: 'Hello',
          excludeKeywords: ['bye'],
        }),
      ).toBe(false);
    });

    it('should return false with no filters applied', () => {
      const msg = makeMessage('m1', 'A', 'Hi', 'global');
      expect(isMessageFiltered(msg, {})).toBe(false);
    });

    it('should be case-insensitive for keyword filter', () => {
      const msg = makeMessage('m1', 'A', 'HELLO WORLD', 'global');
      expect(isMessageFiltered(msg, { keyword: 'hello' })).toBe(false);
    });
  });
});

// ── GAME-HUD-CHAT-R007 — Name formatting ─────────────────────────────

describe('GAME-HUD-CHAT-R007 — Name formatting', () => {
  describe('showSenderName', () => {
    it('should prefix sender name', () => {
      const msg = makeMessage('m1', 'Alice', 'Hello');
      const result = showSenderName(msg, { format: 'prefix', separator: ': ' });
      expect(result).toBe('Alice: Hello');
    });

    it('should suffix sender name', () => {
      const msg = makeMessage('m1', 'Bob', 'Hello');
      const result = showSenderName(msg, { format: 'suffix', separator: '- ' });
      // Source code does: `${message.text}${options.separator}${formatted}`
      expect(result).toBe('Hello- Bob');
    });

    it('should use default prefix format', () => {
      const msg = makeMessage('m1', 'Charlie', 'Hi');
      const result = showSenderName(msg);
      expect(result).toBe('Charlie: Hi');
    });

    it('should return just text when no sender', () => {
      const msg: ChatMessage = {
        id: 'm1',
        sender: '',
        text: 'Anonymous message',
        channel: 'global',
        timestamp: now,
      };
      const result = showSenderName(msg);
      expect(result).toBe('Anonymous message');
    });

    it('should use custom separator for prefix', () => {
      const msg = makeMessage('m1', 'Dave', 'Test');
      const result = showSenderName(msg, { format: 'prefix', separator: ' | ' });
      expect(result).toBe('Dave | Test');
    });

    it('should use custom separator for suffix', () => {
      const msg = makeMessage('m1', 'Eve', 'Test');
      const result = showSenderName(msg, { format: 'suffix', separator: '| ' });
      // Source does: `${message.text}${options.separator}${formatted}` = "Test| Eve"
      expect(result).toBe('Test| Eve');
    });
  });

  describe('formatMessageWithSender', () => {
    it('should set formatted property on message', () => {
      const msg = makeMessage('m1', 'Frank', 'Hi');
      const result = formatMessageWithSender(msg, { format: 'prefix', separator: ': ' });
      expect(msg.formatted).toBe('Frank: Hi');
      expect(result).toBe('Frank: Hi');
    });

    it('should return the formatted string', () => {
      const msg = makeMessage('m1', 'Grace', 'Bye');
      const result = formatMessageWithSender(msg, { format: 'suffix', separator: ' < ' });
      expect(result).toBe('Bye < Grace');
    });

    it('should handle empty sender', () => {
      const msg: ChatMessage = {
        id: 'm1',
        sender: '',
        text: 'Empty',
        channel: 'global',
        timestamp: now,
      };
      const result = formatMessageWithSender(msg, { format: 'prefix', separator: ': ' });
      expect(result).toBe('Empty');
      expect(msg.formatted).toBe('Empty');
    });

    it('should overwrite previous formatted value', () => {
      const msg = makeMessage('m1', 'A', 'Hello');
      msg.formatted = 'old';
      formatMessageWithSender(msg, { format: 'suffix', separator: ' < ' });
      // Source does: `${message.text} ${options.separator}${formatted}`
      expect(msg.formatted).toBe('Hello < A');
    });
  });
});

// ── GAME-HUD-CHAT-R008 — Auto-scroll ─────────────────────────────────

describe('GAME-HUD-CHAT-R008 — Chat auto-scroll', () => {
  let state: ChatDisplayState;

  beforeEach(() => {
    state = createChatDisplayState();
  });

  describe('autoScrollChat', () => {
    it('should scroll to bottom by default', () => {
      const result = autoScrollChat(state);
      expect(result.scrollToBottom).toBe(true);
    });

    it('should scroll when alwaysScroll and userAtBottom are true', () => {
      const result = autoScrollChat(state, { alwaysScroll: true, userAtBottom: true });
      expect(result.scrollToBottom).toBe(true);
    });

    it('should not scroll when userAtBottom is false', () => {
      const result = autoScrollChat(state, { alwaysScroll: true, userAtBottom: false });
      expect(result.scrollToBottom).toBe(false);
    });

    it('should not scroll when alwaysScroll is false', () => {
      const result = autoScrollChat(state, { alwaysScroll: false, userAtBottom: true });
      expect(result.scrollToBottom).toBe(false);
    });

    it('should not scroll when both are false', () => {
      const result = autoScrollChat(state, { alwaysScroll: false, userAtBottom: false });
      expect(result.scrollToBottom).toBe(false);
    });

    it('should ignore undefined options (default true)', () => {
      const result = autoScrollChat(state, undefined);
      expect(result.scrollToBottom).toBe(true);
    });

    it('should return a new object each time', () => {
      const r1 = autoScrollChat(state);
      const r2 = autoScrollChat(state);
      expect(r1).not.toBe(r2);
      expect(r1.scrollToBottom).toBe(r2.scrollToBottom);
    });

    it('should handle messages in state', () => {
      state.messages.push(makeMessage('m1', 'A', 'Hi'));
      state.messages.push(makeMessage('m2', 'B', 'Hello'));
      const result = autoScrollChat(state);
      expect(result.scrollToBottom).toBe(true);
    });
  });

  describe('scrollToMessage', () => {
    it('should set scrollTargetIndex when message exists', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      state.messages.push(makeMessage('m2', 'B', '2'));
      state.messages.push(makeMessage('m3', 'C', '3'));

      const result = scrollToMessage(state, 'm2');
      expect(result).toBe(true);
      expect(state.scrollTargetIndex).toBe(1);
    });

    it('should return false when message does not exist', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      const result = scrollToMessage(state, 'nonexistent');
      expect(result).toBe(false);
      expect(state.scrollTargetIndex).toBeUndefined();
    });

    it('should return false for empty messages array', () => {
      const result = scrollToMessage(state, 'm1');
      expect(result).toBe(false);
    });

    it('should update scrollTargetIndex for first message', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      const result = scrollToMessage(state, 'm1');
      expect(result).toBe(true);
      expect(state.scrollTargetIndex).toBe(0);
    });

    it('should update scrollTargetIndex for last message', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      state.messages.push(makeMessage('m2', 'B', '2'));
      const result = scrollToMessage(state, 'm2');
      expect(result).toBe(true);
      expect(state.scrollTargetIndex).toBe(1);
    });

    it('should not modify messages array', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      scrollToMessage(state, 'm1');
      expect(state.messages).toHaveLength(1);
    });

    it('should work after previous scroll target', () => {
      state.messages.push(makeMessage('m1', 'A', '1'));
      state.messages.push(makeMessage('m2', 'B', '2'));

      scrollToMessage(state, 'm1');
      expect(state.scrollTargetIndex).toBe(0);

      const result = scrollToMessage(state, 'm2');
      expect(result).toBe(true);
      expect(state.scrollTargetIndex).toBe(1);
    });
  });
});
