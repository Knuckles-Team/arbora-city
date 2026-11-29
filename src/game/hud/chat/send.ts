// Send a chat message to all players or channel
// GAME-HUD-CHAT-R003

import { type ChatMessage, type ChatChannel } from '../types';
import { type ChatDisplayState } from './display';

export interface SendOptions {
  sender: string;
  text: string;
  channel?: ChatChannel;
}

/**
 * Send a chat message to all players or channel.
 * The game sends a chat message to all players or channel.
 */
export function sendChatMessage(
  _state: ChatDisplayState,
  options: SendOptions,
): ChatMessage {
  const channel = options.channel ?? 'global';

  const message: ChatMessage = {
    id: generateMessageId(),
    sender: options.sender,
    text: options.text,
    channel,
    timestamp: Date.now(),
  };

  return message;
}

/**
 * Send and display a chat message (combines send + display).
 */
export function sendAndDisplay(
  state: ChatDisplayState,
  options: SendOptions,
): ChatMessage {
  const message = sendChatMessage(state, options);
  state.messages.push(message);
  return message;
}

/**
 * Generate a unique message ID.
 */
function generateMessageId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}
