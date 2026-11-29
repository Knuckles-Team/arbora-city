// GAME-NPC-DIALOGUE-RADIO-R005

/**
 * Play enemy radio chatter within range.
 * GAME-NPC-DIALOGUE-RADIO-R005
 */

import type { NpcId, Vec3 } from '../../base-types.js';
import { getAllRadioTypes } from './define.js';

export interface EnemyRadioIntercept {
  enemyId: NpcId;
  frequency: number;
  message: string;
  range: number;
  interceptedAt: number;
}

/**
 * Play enemy radio chatter within range.
 * GAME-NPC-DIALOGUE-RADIO-R005
 */
export function playEnemyRadio(
  enemyId: NpcId,
  enemyPos: Vec3,
  listenerPos: Vec3,
  maxRange: number = 50
): EnemyRadioIntercept {
  const dx = enemyPos.x - listenerPos.x;
  const dy = enemyPos.y - listenerPos.y;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist > maxRange) {
    return {
      enemyId,
      frequency: 0,
      message: '',
      range: dist,
      interceptedAt: Date.now(),
    };
  }

  const radios = getAllRadioTypes();
  const radio = radios[Math.floor(Math.random() * radios.length)] || { frequency: 156.8 };

  const messages = [
    'Base, sector clear.',
    'Enemy spotted!',
    'Moving to position.',
    'Requesting backup.',
    'Hold your position.',
  ];

  return {
    enemyId,
    frequency: radio.frequency,
    message: messages[Math.floor(Math.random() * messages.length)],
    range: dist,
    interceptedAt: Date.now(),
  };
}
