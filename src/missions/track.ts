// GAME-MISSIONS-R003 — Track progress on mission objectives

import { getMission } from './create.ts';
import { getAcceptedRecord, getAcceptedMission } from './accept.ts';

/**
 * Track mission objectives.
 * GAME-MISSIONS-R003
 */
export function updateObjective(playerId: string, objectiveId: string, amount: number = 1): boolean {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return false;

  const mission = getMission(accepted.missionId);
  if (!mission) return false;

  const objective = mission.objectives.find(o => o.id === objectiveId);
  if (!objective) return false;
  if (objective.completed) return false;

  objective.progress += amount;
  if (objective.progress >= objective.target) {
    objective.progress = objective.target;
    objective.completed = true;
  }

  return true;
}

/**
 * Get objective progress.
 */
export function getObjectiveProgress(playerId: string, objectiveId: string): number {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return 0;

  const mission = getMission(accepted.missionId);
  if (!mission) return 0;

  const objective = mission.objectives.find(o => o.id === objectiveId);
  return objective?.progress ?? 0;
}

/**
 * Check if all objectives are complete.
 */
export function areAllObjectivesComplete(playerId: string): boolean {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return false;

  const mission = getMission(accepted.missionId);
  if (!mission) return false;

  return mission.objectives.every(o => o.completed);
}

/**
 * Get all objective statuses.
 */
export function getObjectiveStatus(playerId: string): Array<{ id: string; progress: number; target: number; completed: boolean }> {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return [];

  const mission = getMission(accepted.missionId);
  if (!mission) return [];

  return mission.objectives.map(o => ({ id: o.id, progress: o.progress, target: o.target, completed: o.completed }));
}
