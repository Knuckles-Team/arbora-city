// GAME-NPC-ESCORT-R001

/**
 * Escort task assignment.
 * GAME-NPC-ESCORT-R001
 */

import type { NpcId } from '../base-types.js';

export interface EscortAssignment {
  /** Key of this assignment in the escort registry. */
  sessionId: string;
  escortNpcId: NpcId;
  escortedNpcId: NpcId;
  active: boolean;
  startedAt: number;
  reason: string;
}

export const escortAssignments = new Map<string, EscortAssignment>();
let escortIdCounter = 0;

/**
 * Assign an NPC to escort the player.
 * GAME-NPC-ESCORT-R001
 */
export function assignEscortTask(
  escortNpcId: NpcId,
  escortedNpcId: NpcId,
  reason: string = 'quest'
): EscortAssignment {
  const id = `escort-${++escortIdCounter}`;
  const assignment: EscortAssignment = {
    sessionId: id,
    escortNpcId,
    escortedNpcId,
    active: true,
    startedAt: Date.now(),
    reason,
  };
  escortAssignments.set(id, assignment);
  return assignment;
}

export function getEscort(id: string): EscortAssignment | undefined {
  return escortAssignments.get(id);
}

export function getEscortByNpc(npcId: NpcId): EscortAssignment[] {
  const result: EscortAssignment[] = [];
  for (const assignment of escortAssignments.values()) {
    if (assignment.escortNpcId === npcId || assignment.escortedNpcId === npcId) {
      result.push(assignment);
    }
  }
  return result;
}

export function getActiveEscorts(): EscortAssignment[] {
  return Array.from(escortAssignments.values()).filter(a => a.active);
}

export function deactivateEscort(id: string): boolean {
  const assignment = escortAssignments.get(id);
  if (assignment) {
    assignment.active = false;
    return true;
  }
  return false;
}

export function removeEscort(id: string): boolean {
  return escortAssignments.delete(id);
}

export function clearEscorts(): void {
  escortAssignments.clear();
}
