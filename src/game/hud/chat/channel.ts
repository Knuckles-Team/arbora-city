// Switch the current chat channel
// GAME-HUD-CHAT-R004

import { type ChatChannel, type ChatDisplayState } from '../types';

export interface ChannelOptions {
  channel: ChatChannel;
}

/**
 * Switch the current chat channel.
 * The game switches the current chat channel.
 */
export function switchChatChannel(
  state: ChatDisplayState,
  options: ChannelOptions,
): ChatDisplayState {
  state.channel = options.channel;
  return state;
}

/**
 * Get the current channel.
 */
export function getCurrentChannel(state: ChatDisplayState): ChatChannel {
  return state.channel;
}
