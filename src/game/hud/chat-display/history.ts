// Store chat messages in a history log
// GAME-HUD-CHAT-DISPLAY-R003

import { type ChatMessage } from '../types';

export interface HistoryOptions {
  maxMessages: number;
}

/**
 * Store a chat message in the history log.
 * The game stores chat messages in a history log.
 */
export function storeChatMessage(
  history: ChatMessage[],
  message: ChatMessage,
  options?: HistoryOptions,
): ChatMessage[] {
  const { maxMessages = 200 } = options ?? {};

  history.push(message);

  // Trim history
  if (history.length > maxMessages) {
    history.splice(0, history.length - maxMessages);
  }

  return history;
}

/**
 * Search chat history for messages matching a query.
 */
export function searchChatHistory(
  history: ChatMessage[],
  query: string,
): ChatMessage[] {
  const lowerQuery = query.toLowerCase();
  return history.filter(
    (m) =>
      m.text.toLowerCase().includes(lowerQuery) ||
      m.sender.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Get messages from the history within a time range.
 */
export function getMessagesInRange(
  history: ChatMessage[],
  fromTime: number,
  toTime: number,
): ChatMessage[] {
  return history.filter((m) => m.timestamp >= fromTime && m.timestamp <= toTime);
}

/**
 * Get the most recent messages.
 */
export function getRecentMessages(
  history: ChatMessage[],
  count: number,
): ChatMessage[] {
  return history.slice(-count);
}
