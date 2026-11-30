// Format chat messages differently by source
// GAME-HUD-CHAT-DISPLAY-R002

import { ChatMessage, ChatSource } from '../types.ts';

export interface FormatOptions {
  source: ChatSource;
  showSender: boolean;
  prefix?: string;
  suffix?: string;
}

/**
 * Format chat messages differently by source.
 * The game formats chat messages differently by source.
 */
export function formatChatMessageBySource(
  message: ChatMessage,
  source: ChatSource,
  options?: FormatOptions,
): string {
  const { showSender = true, prefix, suffix } = options ?? {};

  const baseText = message.text ?? '';
  const sender = message.sender ?? '';

  switch (source) {
    case 'global': {
      const prefixText = prefix ?? '[Global] ';
      return showSender
        ? `${prefixText}${sender}: ${baseText}`
        : `${prefixText}${baseText}`;
    }
    case 'say': {
      const prefixText = prefix ?? '[Say] ';
      return showSender
        ? `${prefixText}OOC ${sender}: ${baseText}`
        : `${prefixText}OOC ${baseText}`;
    }
    case 'team': {
      const prefixText = prefix ?? '[Team] ';
      return showSender
        ? `${prefixText}(${sender}) ${baseText}`
        : `${prefixText}${baseText}`;
    }
    default: {
      return baseText;
    }
  }
}

/**
 * Get the display color for a source type.
 */
export function getChatSourceColor(source: ChatSource): { r: number; g: number; b: number } {
  const colors: Record<ChatSource, { r: number; g: number; b: number }> = {
    global: { r: 200, g: 200, b: 200 },
    say: { r: 150, g: 150, b: 255 },
    team: { r: 100, g: 200, b: 100 },
  };
  return colors[source];
}
