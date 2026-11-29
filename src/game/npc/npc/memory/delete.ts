// GAME-NPC-MEMORY-R006

/**
 * Delete very old memories.
 * GAME-NPC-MEMORY-R006
 */

import type { NpcId } from '../base-types.js';
import { getMemories } from './store.js';

export interface DeleteResult {
  npcId: NpcId;
  deletedCount: number;
  deletedIds: string[];
  remainingCount: number;
}

/**
 * Delete very old memories.
 * GAME-NPC-MEMORY-R006
 */
export function deleteOldMemories(
  npcId: NpcId,
  maxAgeMs: number = 86400000 * 7 // 7 days
): DeleteResult {
  const all = getMemories(npcId);
  const now = Date.now();
  const toDelete: string[] = [];

  for (const memory of all) {
    if (now - memory.timestamp > maxAgeMs) {
      toDelete.push(memory.id);
    }
  }

  return {
    npcId,
    deletedCount: toDelete.length,
    deletedIds: toDelete,
    remainingCount: all.length - toDelete.length,
  };
}
