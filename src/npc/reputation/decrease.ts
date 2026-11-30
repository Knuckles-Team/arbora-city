// GAME-NPC-REPUTATION-R003

/**
 * Decrease trust with an NPC based on actions.
 * GAME-NPC-REPUTATION-R003
 */

import type { NpcId } from '../base-types.js';
import { getReputation, setReputation } from './define.js';

export interface TrustDecrease {
  subjectId: NpcId;
  targetId: NpcId;
  oldScore: number;
  newScore: number;
  change: number;
  reason: string;
}

/**
 * Decrease trust with an NPC based on actions.
 * GAME-NPC-REPUTATION-R003
 */
export function decreaseTrust(
  subjectId: NpcId,
  targetId: NpcId,
  amount: number = 1,
  reason: string = 'negative_action'
): TrustDecrease {
  const existing = getReputation(subjectId, targetId);
  const oldScore = existing?.score || 0;
  const newScore = Math.max(-100, oldScore - amount);

  setReputation(subjectId, targetId, newScore);

  // Add reason to the current record (getReputation after setReputation gives us the latest)
  const record = getReputation(subjectId, targetId);
  if (record) {
    record.reasons.push(reason);
  }

  return {
    subjectId,
    targetId,
    oldScore,
    newScore,
    change: -amount,
    reason,
  };
}

export function stealFromNpc(
  subjectId: NpcId,
  targetId: NpcId
): TrustDecrease {
  return decreaseTrust(subjectId, targetId, 15, 'theft');
}

export function attackNpc(
  subjectId: NpcId,
  targetId: NpcId
): TrustDecrease {
  return decreaseTrust(subjectId, targetId, 25, 'attack');
}

export function lieToNpc(
  subjectId: NpcId,
  targetId: NpcId
): TrustDecrease {
  return decreaseTrust(subjectId, targetId, 10, 'deception');
}
