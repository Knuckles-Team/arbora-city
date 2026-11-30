// GAME-MISSIONS-R008 — List all available missions for a player

import { getMission } from './create.ts';
import { getAvailableMissions } from './create.ts';
import { getAcceptedRecord } from './accept.ts';

export interface MissionListItem {
  id: string;
  title: string;
  description: string;
  requiredLevel: number;
  giver: string;
  objectiveCount: number;
}

/**
 * List available missions.
 * GAME-MISSIONS-R008
 */
export function listAvailableMissions(requiredLevel?: number): MissionListItem[] {
  const missions = getAvailableMissions();

  if (requiredLevel !== undefined) {
    return missions
      .filter(m => m.requiredLevel <= requiredLevel)
      .map(m => missionToListItem(m));
  }

  return missions.map(m => missionToListItem(m));
}

/**
 * Get a mission summary.
 */
export function getMissionSummary(playerId: string): MissionListItem | null {
  const accepted = getAcceptedRecord(playerId);
  if (!accepted) return null;

  const mission = getMission(accepted.missionId);
  if (!mission) return null;

  return missionToListItem(mission);
}

function missionToListItem(mission: { id: string; title: string; description: string; requiredLevel: number; giver: string; objectives: Array<{ id: string; description: string }>; status: string }): MissionListItem {
  return {
    id: mission.id,
    title: mission.title,
    description: mission.description,
    requiredLevel: mission.requiredLevel,
    giver: mission.giver,
    objectiveCount: mission.objectives.length,
  };
}
