// CITY-PROGRESSION-R001.1 — Allow a player to accept an available mission

import { getMission, type Mission } from './create';

interface AcceptedMission {
  missionId: string;
  playerId: string;
  acceptedAt: number;
}

const acceptedMissions: Map<string, AcceptedMission> = new Map();

/**
 * Accept a mission.
 * CITY-PROGRESSION-R001.1
 */
export function acceptMission(playerId: string, missionId: string): boolean {
  const mission = getMission(missionId);
  if (!mission || mission.status !== 'available') return false;

  mission.status = 'active';
  acceptedMissions.set(playerId, {
    missionId,
    playerId,
    acceptedAt: Date.now(),
  });

  return true;
}

/**
 * Get the accepted mission record for a player.
 */
export function getAcceptedRecord(playerId: string): AcceptedMission | undefined {
  return acceptedMissions.get(playerId);
}

/**
 * Get the accepted mission for a player.
 */
export function getAcceptedMission(playerId: string): Mission | undefined {
  const record = acceptedMissions.get(playerId);
  if (!record) return undefined;
  return getMission(record.missionId);
}

/**
 * Check if a player has an active mission.
 */
export function hasActiveMission(playerId: string): boolean {
  return acceptedMissions.has(playerId);
}

/**
 * Get all active missions.
 */
export function getActiveMissions(): Mission[] {
  return Array.from(acceptedMissions.values())
    .map(r => getMission(r.missionId))
    .filter((m): m is Mission => m !== undefined && m.status === 'active');
}

/**
 * Clear accepted mission (for testing).
 */
export function clearAcceptedMissions(): void {
  acceptedMissions.clear();
}
