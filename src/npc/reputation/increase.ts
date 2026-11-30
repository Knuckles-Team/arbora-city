// GAME-NPC-REPUTATION-R002

/**
 * Increase trust with an NPC based on actions.
 * GAME-NPC-REPUTATION-R002
 */

import type { NpcId } from '../base-types.js';
import { getReputation, setReputation } from './define.js';

export interface TrustIncrease {
  subjectId: NpcId;
  targetId: NpcId;
  oldScore: number;
  newScore: number;
  change: number;
  reason: string;
}

/**
 * Increase trust with an NPC based on actions.
 * GAME-NPC-REPUTATION-R002
 */
export function increaseTrust(
  subjectId: NpcId,
  targetId: NpcId,
  amount: number = 1,
  reason: string = 'positive_action'
): TrustIncrease {
  const existing = getReputation(subjectId, targetId);
  const oldScore = existing?.score || 0;
  const newScore = Math.min(100, oldScore + amount);

  // Get a reference so we can add the reason
  setReputation(subjectId, targetId, newScore);
  const record = getReputation(subjectId, targetId);

  // Add reason to the current record
  if (record) {
    record.reasons.push(reason);
  }

  return {
    subjectId,
    targetId,
    oldScore,
    newScore,
    change: amount,
    reason,
  };
}

export function giveGift(
  subjectId: NpcId,
  targetId: NpcId
): TrustIncrease {
  return increaseTrust(subjectId, targetId, 5, 'gift_received');
}

export function helpNpc(
  subjectId: NpcId,
  targetId: NpcId
): TrustIncrease {
  return increaseTrust(subjectId, targetId, 3, 'help_provided');
}

export function complimentNpc(
  subjectId: NpcId,
  targetId: NpcId
): TrustIncrease {
  return increaseTrust(subjectId, targetId, 2, 'compliment');
}
