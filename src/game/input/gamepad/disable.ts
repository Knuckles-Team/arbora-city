// GAME-INPUT-GAMEPAD-R008 — Disable gamepad input

import { type GamepadConfiguration } from './configure.js';

/** Input mode indicating the primary input method. */
export const InputMode = {
  KeyboardMouse: 'keyboardMouse',
  Gamepad: 'gamepad',
} as const;
export type InputMode = (typeof InputMode)[keyof typeof InputMode];

/** Result of a gamepad disable operation. */
export interface DisableResult {
  /** Whether the operation was successful. */
  success: boolean;
  /** The previous gamepad-enabled state. */
  previousEnabled: boolean;
  /** The input mode after the operation. */
  inputMode: InputMode;
}

/**
 * Disable gamepad input when keyboard/mouse is active.
 * @param config - The gamepad configuration to modify.
 * @param keyboardActive - Whether keyboard/mouse input is currently active.
 * @returns Result of the disable operation.
 */
export function disableGamepadWhenKeyboardActive(
  config: GamepadConfiguration,
  keyboardActive: boolean,
): DisableResult {
  const previousEnabled = config.gamepadEnabled;

  if (keyboardActive && config.gamepadEnabled) {
    // Switch to keyboard/mouse mode — disable gamepad.
    config.gamepadEnabled = false;
    return { success: true, previousEnabled: true, inputMode: InputMode.KeyboardMouse };
  }

  if (!keyboardActive && !config.gamepadEnabled) {
    // Keyboard/mouse inactive — re-enable gamepad.
    config.gamepadEnabled = true;
    return { success: true, previousEnabled: false, inputMode: InputMode.Gamepad };
  }

  return { success: !config.gamepadEnabled, previousEnabled, inputMode: config.gamepadEnabled ? InputMode.Gamepad : InputMode.KeyboardMouse };
}

/** Check if gamepad should be disabled based on recent activity. */
export function shouldDisableGamepad(_gamepadActive: boolean, keyboardActive: boolean, recentGamepadMs: number, recentKeyboardMs: number): boolean {
  // Disable gamepad if keyboard has been used recently and gamepad hasn't.
  if (keyboardActive && recentKeyboardMs < recentGamepadMs && recentKeyboardMs < 5000) {
    return true;
  }
  return false;
}
