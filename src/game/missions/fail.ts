// CITY-PROGRESSION-R001.5 — Mark a mission as failed

import { getMission } from './create';
import { getAcceptedRecord } from './accept';

/**
 * Fail a mission.
 * CITY-PROGRESSION-R001.5
 */
export function failMission(playerId: string): boolean {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return false;

  const mission = getMission(accepted.missionId);
  if (!mission) return false;

  mission.status = 'failed';
  return true;
}

/**
 * Check if a mission is failed.
 */
export function isFailed(playerId: string): boolean {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return false;

  const mission = getMission(accepted.missionId);
  return mission !== undefined && mission.status === 'failed';
}
