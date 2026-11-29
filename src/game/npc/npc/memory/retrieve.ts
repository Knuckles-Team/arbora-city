// GAME-NPC-MEMORY-R002

/**
 * Memory retrieval for an NPC.
 * GAME-NPC-MEMORY-R002
 */

import type { NpcId, MemoryEntry } from '../base-types.js';
import { getMemories } from './store.js';

export interface MemoryQuery {
  npcId: NpcId;
  type?: MemoryEntry['type'];
  maxResults?: number;
  minWeight?: number;
}

export interface MemoryRetrievalResult {
  memories: MemoryEntry[];
  totalCount: number;
  filteredCount: number;
}

/**
 * Retrieve a memory for an NPC.
 * GAME-NPC-MEMORY-R002
 */
export function retrieveMemories(
  npcId: NpcId,
  query?: MemoryQuery
): MemoryRetrievalResult {
  const all = getMemories(npcId);

  let filtered = all;
  if (query) {
    if (query.type) {
      filtered = filtered.filter(m => m.type === query.type);
    }
    if (query.minWeight !== undefined) {
      filtered = filtered.filter(m => m.emotionalWeight >= query.minWeight!);
    }
  }

  const maxResults = query?.maxResults ?? filtered.length;
  const limited = filtered.slice(0, maxResults);

  return {
    memories: limited,
    totalCount: all.length,
    filteredCount: limited.length,
  };
}

/**
 * Get a specific memory by ID.
 * GAME-NPC-MEMORY-R002
 */
export function getMemoryById(
  npcId: NpcId,
  memoryId: string
): MemoryEntry | undefined {
  const all = getMemories(npcId);
  return all.find(m => m.id === memoryId);
}

/**
 * Find memories related to a specific NPC.
 * GAME-NPC-MEMORY-R002
 */
export function getMemoriesAboutNpc(
  npcId: NpcId,
  targetNpcId: NpcId
): MemoryEntry[] {
  const all = getMemories(npcId);
  return all.filter(m => m.relatedNpcId === targetNpcId);
}
