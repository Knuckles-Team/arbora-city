// GAME-NPC-REPUTATION-R005

/**
 * Apply effects based on NPC reputation.
 * GAME-NPC-REPUTATION-R005
 */

import type { NpcId } from '../base-types.js';
import { getReputation, getTrustLevel } from './define.js';

export type ReputationEffect =
  | 'discount_10'
  | 'discount_25'
  | 'no_discount'
  | 'premium_10'
  | 'premium_25'
  | 'refuse_service'
  | 'attack_on_sight';

export interface ReputationEffectResult {
  subjectId: NpcId;
  targetId: NpcId;
  effect: ReputationEffect;
  score: number;
  levelName: string;
}

/**
 * Apply effects based on NPC reputation.
 * GAME-NPC-REPUTATION-R005
 */
export function applyReputationEffect(
  subjectId: NpcId,
  targetId: NpcId
): ReputationEffectResult {
  const record = getReputation(subjectId, targetId);
  const score = record?.score || 0;
  const level = getTrustLevel(score);

  let effect: ReputationEffect;
  if (score >= 50) {
    effect = 'discount_25';
  } else if (score >= 10) {
    effect = 'discount_10';
  } else if (score >= -9) {
    effect = 'no_discount';
  } else if (score >= -50) {
    effect = 'premium_10';
  } else {
    effect = 'premium_25';
  }

  return {
    subjectId,
    targetId,
    effect,
    score,
    levelName: level.name,
  };
}

export function getTradeEffect(
  subjectId: NpcId,
  targetId: NpcId
): { discount: number } {
  const result = applyReputationEffect(subjectId, targetId);
  switch (result.effect) {
    case 'discount_25':
      return { discount: 25 };
    case 'discount_10':
      return { discount: 10 };
    case 'no_discount':
      return { discount: 0 };
    case 'premium_10':
      return { discount: -10 };
    case 'premium_25':
      return { discount: -25 };
    default:
      return { discount: 0 };
  }
}
