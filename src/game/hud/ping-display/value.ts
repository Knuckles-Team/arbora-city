// Display the current ping value
// GAME-HUD-PING-DISPLAY-R001

import { type PingDisplayState } from '../types';

export interface PingOptions {
  value: number;
}

/**
 * Display the current ping value.
 * The game displays the current ping value.
 */
export function setPingValue(
  state: PingDisplayState,
  options: PingOptions,
): PingDisplayState {
  state.value = Math.max(0, options.value);
  state.visible = true;
  return state;
}

/**
 * Get the current ping value.
 */
export function getPingValue(state: PingDisplayState): number {
  return state.value;
}

/**
 * Create default ping display state.
 */
export function createPingDisplayState(): PingDisplayState {
  return {
    value: 0,
    quality: 'excellent',
    color: { r: 0, g: 255, b: 0, a: 1.0 },
    icon: '\u25C6', // filled diamond
    visible: true,
  };
}
