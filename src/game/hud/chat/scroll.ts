// Auto-scroll chat to the latest message
// GAME-HUD-CHAT-R008

import { type ChatDisplayState } from './display';

export interface ScrollOptions {
  alwaysScroll: boolean;
  userAtBottom: boolean;
}

/**
 * Auto-scroll chat to the latest message.
 * The game auto-scrolls chat to the latest message.
 */
export function autoScrollChat(
  _state: ChatDisplayState,
  options?: ScrollOptions,
): { scrollToBottom: boolean } {
  const { alwaysScroll = true, userAtBottom = true } = options ?? {};

  return {
    scrollToBottom: alwaysScroll && userAtBottom,
  };
}

/**
 * Scroll the chat display to a specific message ID.
 */
export function scrollToMessage(state: ChatDisplayState, messageId: string): boolean {
  const index = state.messages.findIndex((m) => m.id === messageId);
  if (index >= 0) {
    state.scrollTargetIndex = index;
    return true;
  }
  return false;
}
