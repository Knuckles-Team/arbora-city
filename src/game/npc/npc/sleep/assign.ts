// CITY-NPC-R013.5

/**
 * Bedroom assignment for NPCs.
 * CITY-NPC-R013.5
 */

import type { NpcId, TilePos } from '../base-types.js';

export interface BedroomAssignment {
  npcId: NpcId;
  bedroomId: string;
  location: TilePos;
  assigned: boolean;
}

const assignments = new Map<NpcId, BedroomAssignment>();

/**
 * Assign a bedroom to an NPC.
 * CITY-NPC-R013.5
 */
export function assignBedroom(
  npcId: NpcId,
  location: TilePos
): BedroomAssignment {
  const assignment: BedroomAssignment = {
    npcId,
    bedroomId: `bedroom-${npcId}`,
    location: { ...location },
    assigned: true,
  };
  assignments.set(npcId, assignment);
  return assignment;
}

export function getBedroom(npcId: NpcId): BedroomAssignment | undefined {
  return assignments.get(npcId);
}

export function removeBedroom(npcId: NpcId): void {
  assignments.delete(npcId);
}

export function clearAllBedrooms(): void {
  assignments.clear();
}
