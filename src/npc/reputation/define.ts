// GAME-NPC-REPUTATION-R001

/**
 * Define trust levels for an NPC.
 * GAME-NPC-REPUTATION-R001
 */

import type { NpcId, ReputationRecord, ReputationValue } from '../base-types.js';

export interface TrustLevel {
  name: string;
  minScore: ReputationValue;
  maxScore: ReputationValue;
  displayName: string;
}

export interface ReputationConfig {
  levels: TrustLevel[];
  defaultScore: ReputationValue;
  maxScore: ReputationValue;
  minScore: ReputationValue;
}

const defaultConfig: ReputationConfig = {
  levels: [
    { name: 'hostile', minScore: -100, maxScore: -50, displayName: 'Hostile' },
    { name: 'distrusted', minScore: -49, maxScore: -10, displayName: 'Distrusted' },
    { name: 'neutral', minScore: -9, maxScore: 9, displayName: 'Neutral' },
    { name: 'trusted', minScore: 10, maxScore: 49, displayName: 'Trusted' },
    { name: 'friend', minScore: 50, maxScore: 100, displayName: 'Friend' },
  ],
  defaultScore: 0,
  maxScore: 100,
  minScore: -100,
};

const reputationData = new Map<NpcId, Map<NpcId, ReputationRecord>>();

/**
 * Define trust levels for an NPC.
 * GAME-NPC-REPUTATION-R001
 */
export function getTrustLevel(score: ReputationValue): TrustLevel {
  for (const level of defaultConfig.levels) {
    if (score >= level.minScore && score <= level.maxScore) {
      return { ...level };
    }
  }
  return defaultConfig.levels[0];
}

export function setReputation(
  subjectId: NpcId,
  targetId: NpcId,
  score: ReputationValue
): void {
  const clamped = Math.max(
    defaultConfig.minScore,
    Math.min(defaultConfig.maxScore, score)
  );

  if (!reputationData.has(subjectId)) {
    reputationData.set(subjectId, new Map());
  }

  const records = reputationData.get(subjectId)!;
  const existing = records.get(targetId);

  records.set(targetId, {
    subjectId,
    targetId,
    score: clamped,
    lastUpdated: Date.now(),
    reasons: existing ? [...existing.reasons] : [],
  });
}

export function getReputation(
  subjectId: NpcId,
  targetId: NpcId
): ReputationRecord | undefined {
  const records = reputationData.get(subjectId);
  return records?.get(targetId);
}

export function getAllReputations(
  subjectId: NpcId
): Map<NpcId, ReputationRecord> {
  return reputationData.get(subjectId) || new Map();
}

export function clearReputation(subjectId: NpcId): void {
  reputationData.delete(subjectId);
}
