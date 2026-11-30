// GAME-NPC-MEMORY-R006

/**
 * Delete very old memories.
 * GAME-NPC-MEMORY-R006
 */

import type { NpcId } from '../base-types.js';
import { getMemories, clearMemories } from './store.js';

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
  maxAgeMs: number = 86400000 * 7, // 7 days
  now: number = Date.now()
): DeleteResult {
  const all = getMemories(npcId);
  const toDelete: string[] = [];

  for (const memory of all) {
    if (now - memory.timestamp >= maxAgeMs) {
      toDelete.push(memory.id);
    }
  }

  // Actually remove the old memories from the store
  if (toDelete.length > 0) {
    const toDeleteSet = new Set(toDelete);
    const remaining = all.filter(m => !toDeleteSet.has(m.id));
    all.length = 0;
    all.push(...remaining);
  }

  return {
    npcId,
    deletedCount: toDelete.length,
    deletedIds: toDelete,
    remainingCount: all.length,
  };
}
