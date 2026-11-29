// Accept chat input from the keyboard
// GAME-HUD-CHAT-R002

import { type ChatDisplayState } from './display';

export interface InputOptions {
  key: string;
  char?: string;
}

/**
 * Accept chat input from the keyboard.
 * The game accepts chat input from the keyboard.
 */
export function acceptChatInput(
  state: ChatDisplayState,
  options: InputOptions,
): ChatDisplayState {
  if (options.key === 'Backspace') {
    state.inputText = state.inputText.slice(0, -1);
  } else if (options.key === 'Enter') {
    return state;
  } else if (options.char) {
    state.inputText += options.char;
  }
  return state;
}

/**
 * Submit the current chat input (trims input).
 */
export function submitChatInput(state: ChatDisplayState): string {
  const text = state.inputText.trim();
  state.inputText = '';
  return text;
}
