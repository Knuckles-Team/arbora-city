// GAME-NPC-DIALOGUE-RADIO-R006

/**
 * Add static noise to radio transmission.
 * GAME-NPC-DIALOGUE-RADIO-R006
 */

import type { Vec3 } from '../../base-types.js';

export interface StaticProfile {
  level: number;          // 0-1
  type: 'white' | 'hiss' | 'crackle';
  durationMs: number;
}

/**
 * Add static noise to radio transmission.
 * GAME-NPC-DIALOGUE-RADIO-R006
 */
export function generateStatic(
  distance: number,
  baseLevel: number = 0.1,
  signalStrength: number = 1.0
): StaticProfile {
  // More distance = more static
  const distanceFactor = Math.min(1, distance / 200);
  const level = Math.min(1, baseLevel + distanceFactor * (1 - signalStrength));

  const types: StaticProfile['type'][] = ['white', 'hiss', 'crackle'];
  const type = types[Math.floor(Math.random() * types.length)];

  return {
    level,
    type,
    durationMs: Math.floor(Math.random() * 200) + 50,
  };
}

export function getStaticAtDistance(
  distance: number,
  baseLevel: number = 0.1
): number {
  const distanceFactor = Math.min(1, distance / 200);
  return Math.min(1, baseLevel + distanceFactor * 0.9);
}
