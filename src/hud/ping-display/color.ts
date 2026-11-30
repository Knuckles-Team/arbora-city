// Color code the ping indicator by quality
// GAME-HUD-PING-DISPLAY-R002

import { PingDisplayState, PingQuality, Color } from '../types.ts';

/**
 * Color code the ping indicator by quality.
 * The game colors the ping indicator by quality.
 */
export function colorPingByQuality(
  state: PingDisplayState,
): PingDisplayState {
  const { value } = state;

  if (value < 30) {
    state.quality = 'excellent';
    state.color = { r: 0, g: 255, b: 0, a: 1.0 };
    state.icon = '\u25C6';
  } else if (value < 70) {
    state.quality = 'good';
    state.color = { r: 100, g: 200, b: 0, a: 1.0 };
    state.icon = '\u25C7';
  } else if (value < 120) {
    state.quality = 'fair';
    state.color = { r: 255, g: 200, b: 0, a: 1.0 };
    state.icon = '\u25CB';
  } else if (value < 200) {
    state.quality = 'poor';
    state.color = { r: 255, g: 100, b: 0, a: 1.0 };
    state.icon = '\u25CF';
  } else {
    state.quality = 'critical';
    state.color = { r: 255, g: 0, b: 0, a: 1.0 };
    state.icon = '\u2717';
  }

  return state;
}

/**
 * Get color for a given ping value.
 */
export function getColorForPing(ping: number): Color {
  return { ...colorPingByQuality(createPingState(ping)).color };
}

/**
 * Get label for a given ping value.
 */
export function getPingLabel(ping: number): string {
  return colorPingByQuality(createPingState(ping)).quality;
}

function createPingState(ping: number): PingDisplayState {
  return {
    value: ping,
    quality: 'excellent',
    color: { r: 0, g: 255, b: 0, a: 1.0 },
    icon: '\u25C6',
    visible: true,
  };
}
