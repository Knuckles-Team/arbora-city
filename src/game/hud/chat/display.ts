// Display a chat message in the chat window
// GAME-HUD-CHAT-R001

import { type ChatMessage, type ChatChannel } from '../types';

export interface ChatDisplayOptions {
  maxHeight: number;
  maxMessages: number;
  showTimestamps: boolean;
  channelFilter?: ChatChannel;
}

/**
 * Display a chat message in the chat window.
 * The game displays a chat message in the chat window.
 */
export function displayChatMessage(
  state: ChatDisplayState,
  message: ChatMessage,
  options?: ChatDisplayOptions,
): ChatDisplayState {
  const { maxMessages = 50, channelFilter } = options ?? {};

  // Filter by channel if specified
  if (channelFilter && message.channel !== channelFilter) {
    return state;
  }

  state.messages.push(message);
  state.visible = true;

  // Trim history
  if (state.messages.length > maxMessages) {
    state.messages = state.messages.slice(-maxMessages);
  }

  return state;
}

export interface ChatDisplayState {
  messages: ChatMessage[];
  visible: boolean;
  inputText: string;
  channel: ChatChannel;
  scrollTargetIndex?: number;
}

/**
 * Initialize chat display state.
 */
export function createChatDisplayState(): ChatDisplayState {
  return {
    messages: [],
    visible: false,
    inputText: '',
    channel: 'global',
  };
}
