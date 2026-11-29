// GAME-ENVIRONMENT-SKY-R002 — Sky color changes based on time

import { type Color3 } from '../types';

/**
 * Sky color presets keyed by time of day.
 */
const SKY_COLORS: Record<string, { top: Color3; bottom: Color3 }> = {
  day: {
    top: { r: 0.3, g: 0.5, b: 0.9 },
    bottom: { r: 0.6, g: 0.8, b: 1.0 },
  },
  dawn: {
    top: { r: 0.4, g: 0.3, b: 0.6 },
    bottom: { r: 1.0, g: 0.6, b: 0.4 },
  },
  dusk: {
    top: { r: 0.3, g: 0.2, b: 0.5 },
    bottom: { r: 0.9, g: 0.4, b: 0.3 },
  },
  night: {
    top: { r: 0.05, g: 0.05, b: 0.15 },
    bottom: { r: 0.1, g: 0.1, b: 0.25 },
  },
};

/**
 * Get sky gradient colors for a given time phase.
 */
export function getSkyColors(timePhase: string): { top: Color3; bottom: Color3 } {
  const colors = SKY_COLORS[timePhase];
  if (colors) return colors;
  // Default to day
  return SKY_COLORS.day;
}

/**
 * Interpolate sky colors between two phases based on a blend factor [0, 1].
 * @param fromPhase - Starting phase
 * @param toPhase - Target phase
 * @param blend - Blend factor (0 = from, 1 = to)
 */
export function blendSkyColors(
  fromPhase: string,
  toPhase: string,
  blend: number
): { top: Color3; bottom: Color3 } {
  const from = SKY_COLORS[fromPhase] ?? SKY_COLORS.day;
  const to = SKY_COLORS[toPhase] ?? SKY_COLORS.day;

  const top: Color3 = {
    r: from.top.r + (to.top.r - from.top.r) * blend,
    g: from.top.g + (to.top.g - from.top.g) * blend,
    b: from.top.b + (to.top.b - from.top.b) * blend,
  };
  const bottom: Color3 = {
    r: from.bottom.r + (to.bottom.r - from.bottom.r) * blend,
    g: from.bottom.g + (to.bottom.g - from.bottom.g) * blend,
    b: from.bottom.b + (to.bottom.b - from.bottom.b) * blend,
  };

  return { top, bottom };
}
