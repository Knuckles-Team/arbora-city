// GAME-NPC-MEMORY-R001

/**
 * Memory storage for NPCs.
 * GAME-NPC-MEMORY-R001
 */

import type { NpcId, MemoryEntry } from '../base-types.js';

const memories = new Map<NpcId, MemoryEntry[]>();
let memoryIdCounter = 0;

/**
 * Store a memory for an NPC.
 * GAME-NPC-MEMORY-R001
 */
export function storeMemory(
  npcId: NpcId,
  type: MemoryEntry['type'],
  description: string,
  relatedNpcId: NpcId | null = null,
  relatedTile: { x: number; y: number } | null = null,
  emotionalWeight: number = 0.5
): MemoryEntry {
  const entry: MemoryEntry = {
    id: `mem-${++memoryIdCounter}`,
    timestamp: Date.now(),
    type,
    description,
    relatedNpcId,
    relatedTile,
    emotionalWeight,
    decayRate: 0.001 + (1 - emotionalWeight) * 0.01,
  };

  if (!memories.has(npcId)) {
    memories.set(npcId, []);
  }
  memories.get(npcId)!.push(entry);

  return entry;
}

export function getMemories(npcId: NpcId): MemoryEntry[] {
  return memories.get(npcId) ?? [];
}

export function addMemory(npcId: NpcId, memory: MemoryEntry): void {
  if (!memories.has(npcId)) {
    memories.set(npcId, []);
  }
  memories.get(npcId)!.push(memory);
}

export function clearMemories(npcId: NpcId): void {
  memories.delete(npcId);
}

/**
 * Clear all memories (for testing isolation).
 */
export function clearAllMemories(): void {
  memories.clear();
  memoryIdCounter = 0;
}

/**
 * Reset the entire module state (for vitest module isolation between tests).
 * Call this in beforeEach when tests use vi.resetModules() to ensure
 * the module's internal state is cleared on re-import.
 */
export function resetModuleState(): void {
  memories.clear();
  memoryIdCounter = 0;
}

export function getAllMemories(): MemoryEntry[] {
  const all: MemoryEntry[] = [];
  for (const entries of memories.values()) {
    all.push(...entries);
  }
  return all;
}

export function countMemories(npcId: NpcId): number {
  return memories.get(npcId)?.length ?? 0;
}
