// GAME-MISSIONS-R006 — Display the current mission and objectives

import { getMission } from './create.ts';
import { getAcceptedRecord, getAcceptedMission } from './accept.ts';
import { getObjectiveStatus } from './track.ts';
import { areAllObjectivesComplete } from './track.ts';

export interface MissionDisplay {
  title: string;
  description: string;
  status: string;
  objectives: Array<{ id: string; description: string; progress: number; target: number; completed: boolean }>;
  rewards: Array<{ type: string; amount: number }>;
  allComplete: boolean;
}

/**
 * Display mission status.
 * GAME-MISSIONS-R006
 */
export function displayMission(playerId: string): MissionDisplay | null {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return null;

  const mission = getMission(accepted.missionId);
  if (!mission) return null;

  return {
    title: mission.title,
    description: mission.description,
    status: mission.status,
    objectives: mission.objectives.map(o => ({
      id: o.id,
      description: o.description,
      progress: o.progress,
      target: o.target,
      completed: o.completed,
    })),
    rewards: mission.rewards.map(r => ({ type: r.type, amount: r.amount })),
    allComplete: areAllObjectivesComplete(playerId),
  };
}

/**
 * Get mission status.
 */
export function getMissionStatus(playerId: string): string | null {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return null;
  return getMission(accepted.missionId)?.status ?? null;
}
