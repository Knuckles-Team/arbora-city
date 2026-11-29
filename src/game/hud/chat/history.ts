// Store chat history for scrolling
// GAME-HUD-CHAT-R005

import { type ChatMessage } from '../types';

export interface ChatHistory {
  entries: ChatMessage[];
  capacity: number;
}

/**
 * Store chat messages in history for scrolling.
 * The game stores chat history for scrolling.
 */
export function storeChatMessage(
  history: ChatHistory,
  message: ChatMessage,
): ChatHistory {
  history.entries.push(message);

  if (history.entries.length > history.capacity) {
    history.entries = history.entries.slice(-history.capacity);
  }

  return history;
}

/**
 * Retrieve messages from history within a page.
 */
export function getChatHistoryPage(
  history: ChatHistory,
  page: number,
  pageSize: number,
): ChatMessage[] {
  const start = Math.max(0, (page - 1) * pageSize);
  const end = start + pageSize;
  return history.entries.slice(start, end);
}

/**
 * Search chat history by keyword.
 */
export function searchChatHistory(
  history: ChatHistory,
  keyword: string,
): ChatMessage[] {
  const lowerKeyword = keyword.toLowerCase();
  return history.entries.filter(
    (msg) =>
      msg.text.toLowerCase().includes(lowerKeyword) ||
      msg.sender.toLowerCase().includes(lowerKeyword),
  );
}
