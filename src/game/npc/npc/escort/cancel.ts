// CITY-NPC-R010.10

/**
 * Cancel escort tasks.
 * CITY-NPC-R010.10
 */

import type { NpcId } from '../base-types.js';
import { deactivateEscort, getEscort, escortAssignments } from './assign.js';
import { stopEscortFollow, clearFollowState } from './follow.js';

export interface CancelResult {
  escortId: string;
  escortNpcId: NpcId;
  successfullyCancelled: boolean;
  reason: string;
}

/**
 * Cancel the escort task.
 * CITY-NPC-R010.10
 */
export function cancelEscort(
  escortId: string,
  reason: string = 'manual'
): CancelResult {
  const escort = getEscort(escortId);
  if (!escort) {
    return {
      escortId,
      escortNpcId: '',
      successfullyCancelled: false,
      reason: `${reason}: escort not found`,
    };
  }

  deactivateEscort(escortId);
  stopEscortFollow(escort.escortNpcId);
  clearFollowState(escort.escortNpcId);

  return {
    escortId,
    escortNpcId: escort.escortNpcId,
    successfullyCancelled: true,
    reason,
  };
}

export function cancelByNpcId(npcId: NpcId, reason: string = 'manual'): CancelResult[] {
  const results: CancelResult[] = [];
  for (const [id, escort] of escortAssignments) {
    if (escort.escortNpcId === npcId || escort.escortedNpcId === npcId) {
      if (escort.active) {
        results.push(cancelEscort(id, reason));
      }
    }
  }
  return results;
}
