// GAME-NPC-MEMORY-R004

/**
 * Associate related memories.
 * GAME-NPC-MEMORY-R004
 */

import type { NpcId, MemoryEntry } from '../base-types.js';
import { getMemories } from './store.js';

export interface MemoryAssociation {
  sourceId: string;
  targetId: string;
  strength: number;
  type: 'causal' | 'temporal' | 'spatial' | 'emotional';
}

const associations = new Map<NpcId, MemoryAssociation[]>();

/**
 * Associate related memories.
 * GAME-NPC-MEMORY-R004
 */
export function associateMemories(
  npcId: NpcId,
  sourceMemory: MemoryEntry,
  targetMemory: MemoryEntry,
  type: MemoryAssociation['type'] = 'causal'
): MemoryAssociation {
  const association: MemoryAssociation = {
    sourceId: sourceMemory.id,
    targetId: targetMemory.id,
    strength: Math.min(
      sourceMemory.emotionalWeight,
      targetMemory.emotionalWeight
    ),
    type,
  };

  if (!associations.has(npcId)) {
    associations.set(npcId, []);
  }
  associations.get(npcId)!.push(association);

  return association;
}

export function getAssociations(npcId: NpcId): MemoryAssociation[] {
  return associations.get(npcId) ?? [];
}

export function getAssociatedMemory(
  npcId: NpcId,
  sourceMemoryId: string
): MemoryAssociation | undefined {
  const all = getAssociations(npcId);
  return all.find(a => a.sourceId === sourceMemoryId);
}
