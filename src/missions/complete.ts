// GAME-MISSIONS-R004 — Complete a mission when all objectives are satisfied

import { getMission } from './create.ts';
import { getAcceptedRecord, getAcceptedMission } from './accept.ts';
import { areAllObjectivesComplete } from './track.ts';

export interface MissionCompletion {
  missionId: string;
  playerId: string;
  completedAt: number;
}

const completions: Map<string, MissionCompletion> = new Map();

/**
 * Complete a mission.
 * GAME-MISSIONS-R004
 */
export function completeMission(playerId: string): boolean | MissionCompletion {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return false;

  if (!areAllObjectivesComplete(playerId)) return false;

  const mission = getMission(accepted.missionId);
  if (!mission) return false;

  mission.status = 'completed';
  const record: MissionCompletion = {
    missionId: accepted.missionId,
    playerId,
    completedAt: Date.now(),
  };
  completions.set(playerId, record);
  return record;
}

/**
 * Check if a mission is completed.
 */
export function isCompleted(playerId: string): boolean {
  return completions.has(playerId);
}

/**
 * Get completion record.
 */
export function getCompletion(playerId: string): MissionCompletion | undefined {
  return completions.get(playerId);
}

/**
 * Clear completions (for testing).
 */
export function clearCompletions(): void {
  completions.clear();
}
