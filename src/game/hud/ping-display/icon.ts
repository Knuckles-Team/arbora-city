// Show a ping status icon
// GAME-HUD-PING-DISPLAY-R003

import { type PingDisplayState, type PingQuality } from '../types';

/**
 * Show a ping status icon based on quality.
 * The game shows a ping status icon.
 */
export function getPingIcon(state: PingDisplayState): string {
  return state.icon;
}

/**
 * Get icon for a specific quality level.
 */
export function getIconForQuality(quality: PingQuality): string {
  const icons: Record<PingQuality, string> = {
    excellent: '\u25C6',  // filled diamond
    good: '\u25C7',       // hollow diamond
    fair: '\u25CB',       // circle
    poor: '\u25CF',       // filled circle
    critical: '\u2717',   // cross
  };
  return icons[quality];
}

/**
 * Get color for a specific quality level.
 */
export function getColorForQuality(quality: PingQuality): { r: number; g: number; b: number } {
  const colors: Record<PingQuality, { r: number; g: number; b: number }> = {
    excellent: { r: 0, g: 255, b: 0 },
    good: { r: 100, g: 200, b: 0 },
    fair: { r: 255, g: 200, b: 0 },
    poor: { r: 255, g: 100, b: 0 },
    critical: { r: 255, g: 0, b: 0 },
  };
  return colors[quality];
}
