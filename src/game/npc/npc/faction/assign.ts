// GAME-NPC-FACTION-R002

/**
 * Assign an NPC to a faction.
 * GAME-NPC-FACTION-R002
 */

import type { NpcId } from '../base-types.js';
import { addMember, getFaction } from './define.js';

export interface FactionAssignment {
  npcId: NpcId;
  factionId: string;
  assignedAt: number;
  assignedBy: string;
}

const assignments = new Map<NpcId, FactionAssignment>();

/**
 * Assign an NPC to a faction.
 * GAME-NPC-FACTION-R002
 */
export function assignNpcToFaction(
  npcId: NpcId,
  factionId: string
): FactionAssignment {
  const faction = getFaction(factionId);
  if (!faction) {
    throw new Error(`Faction '${factionId}' not found`);
  }

  addMember(factionId, npcId);

  const assignment: FactionAssignment = {
    npcId,
    factionId,
    assignedAt: Date.now(),
    assignedBy: 'system',
  };

  assignments.set(npcId, assignment);
  return assignment;
}

export function getNpcFaction(npcId: NpcId): FactionAssignment | undefined {
  return assignments.get(npcId);
}

export function removeNpcFromFaction(npcId: NpcId): void {
  const assignment = assignments.get(npcId);
  if (assignment) {
    addMember(assignment.factionId, npcId); // will return false if not present
    assignments.delete(npcId);
  }
}

export function getAllAssignments(): FactionAssignment[] {
  return Array.from(assignments.values());
}

export function getMembersOfFaction(factionId: string): NpcId[] {
  return Array.from(assignments.keys()).filter(
    npcId => assignments.get(npcId)?.factionId === factionId
  );
}
