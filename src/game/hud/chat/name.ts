// Show the sender name with each message
// GAME-HUD-CHAT-R007

import { type ChatMessage } from '../types';

export interface NameOptions {
  format: 'prefix' | 'suffix';
  separator: string;
}

/**
 * Show the sender name with each message.
 * The game shows the sender name with each message.
 */
export function showSenderName(
  message: ChatMessage,
  options: NameOptions = { format: 'prefix', separator: ': ' },
): string {
  if (message.sender) {
    const formatted = message.sender;
    if (options.format === 'prefix') {
      return `${formatted}${options.separator}${message.text}`;
    }
    return `${message.text} ${options.separator}${formatted}`;
  }
  return message.text;
}

/**
 * Get the formatted message display with sender name.
 */
export function formatMessageWithSender(
  message: ChatMessage,
  options: NameOptions = { format: 'prefix', separator: ': ' },
): string {
  message.formatted = showSenderName(message, options);
  return message.formatted;
}
