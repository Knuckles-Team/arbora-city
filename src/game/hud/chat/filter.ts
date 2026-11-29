// Filter chat messages based on content
// GAME-HUD-CHAT-R006

import { type ChatMessage, type ChatChannel } from '../types';

export interface FilterOptions {
  keyword?: string;
  channel?: ChatChannel;
  sender?: string;
  excludeKeywords?: string[];
}

/**
 * Filter chat messages based on content.
 * The game filters chat messages based on content.
 */
export function filterChatMessages(
  messages: ChatMessage[],
  options: FilterOptions,
): ChatMessage[] {
  let filtered = messages;

  if (options.channel) {
    filtered = filtered.filter((msg) => msg.channel === options.channel);
  }

  if (options.sender) {
    filtered = filtered.filter((msg) => msg.sender === options.sender);
  }

  if (options.keyword) {
    const lower = options.keyword.toLowerCase();
    filtered = filtered.filter((msg) =>
      msg.text.toLowerCase().includes(lower),
    );
  }

  if (options.excludeKeywords) {
    filtered = filtered.filter((msg) =>
      !options.excludeKeywords!.some((kw) =>
        msg.text.toLowerCase().includes(kw.toLowerCase()),
      ),
    );
  }

  return filtered;
}

/**
 * Check if a message should be filtered out.
 */
export function isMessageFiltered(message: ChatMessage, options: FilterOptions): boolean {
  if (options.channel && message.channel !== options.channel) return true;
  if (options.sender && message.sender !== options.sender) return true;
  if (options.keyword && !message.text.toLowerCase().includes(options.keyword.toLowerCase())) return true;
  if (options.excludeKeywords?.some((kw) => message.text.toLowerCase().includes(kw.toLowerCase()))) return true;
  return false;
}
