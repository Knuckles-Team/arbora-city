// GAME-NPC-REPUTATION-R004

/**
 * Query the current trust level with an NPC.
 * GAME-NPC-REPUTATION-R004
 */

import type { NpcId, ReputationRecord } from '../base-types.js';
import { getReputation, getTrustLevel } from './define.js';

/**
 * Query the current trust level with an NPC.
 * GAME-NPC-REPUTATION-R004
 */
export function queryTrustLevel(
  subjectId: NpcId,
  targetId: NpcId
): { subjectId: NpcId; targetId: NpcId; score: number; level: { name: string; minScore: number; maxScore: number; displayName: string }; recentActions: string[] } {
  const record = getReputation(subjectId, targetId);
  const score = record?.score || 0;
  const level = getTrustLevel(score);

  return {
    subjectId,
    targetId,
    score,
    level,
    recentActions: record?.reasons.slice(-5) || [],
  };
}

export function isFriendly(
  subjectId: NpcId,
  targetId: NpcId
): boolean {
  const record = getReputation(subjectId, targetId);
  return (record?.score || 0) >= 10;
}

export function isHostile(
  subjectId: NpcId,
  targetId: NpcId
): boolean {
  const record = getReputation(subjectId, targetId);
  return (record?.score || 0) < -50;
}
