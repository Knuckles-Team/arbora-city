// GAME-NPC-MEMORY-R003

/**
 * Memory decay over time.
 * GAME-NPC-MEMORY-R003
 */

import type { NpcId } from '../base-types.js';
import { getMemories } from './store.js';

export interface DecayResult {
  npcId: NpcId;
  beforeCount: number;
  afterCount: number;
  decayedIds: string[];
}

/**
 * Decay a memory over time.
 * GAME-NPC-MEMORY-R003
 */
export function decayMemory(
  npcId: NpcId,
  now: number = Date.now()
): DecayResult {
  const all = getMemories(npcId);
  const beforeCount = all.length;
  const decayed: string[] = [];

  for (const memory of all) {
    const ageHours = (now - memory.timestamp) / (1000 * 60 * 60);
    if (ageHours > 24) {
      memory.emotionalWeight -= memory.decayRate * ageHours;
      if (memory.emotionalWeight <= 0) {
        decayed.push(memory.id);
      }
    }
  }

  return {
    npcId,
    beforeCount,
    afterCount: beforeCount - decayed.length,
    decayedIds: decayed,
  };
}

export function decayAllMemories(
  npcId: NpcId
): void {
  const all = getMemories(npcId);
  const now = Date.now();

  for (const memory of all) {
    const ageHours = (now - memory.timestamp) / (1000 * 60 * 60);
    memory.emotionalWeight -= memory.decayRate * ageHours;
    memory.emotionalWeight = Math.max(0, memory.emotionalWeight);
  }
}
