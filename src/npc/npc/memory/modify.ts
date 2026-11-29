// GAME-NPC-MEMORY-R005

/**
 * Modify NPC behavior based on memories.
 * GAME-NPC-MEMORY-R005
 */

import type { NpcId } from '../base-types.js';
import { retrieveMemories } from './retrieve.js';
import { getMemories } from './store.js';

export type MemoryBehavior =
  | 'trust'
  | 'fear'
  | 'hostility'
  | 'curiosity'
  | 'neutrality'
  | 'friendship';

export interface BehaviorFromMemory {
  npcId: NpcId;
  behavior: MemoryBehavior;
  confidence: number;
  influencingMemories: string[];
}

/**
 * Modify NPC behavior based on memories.
 * GAME-NPC-MEMORY-R005
 */
export function modifyBehaviorFromMemory(
  npcId: NpcId
): BehaviorFromMemory {
  const memories = getMemories(npcId);
  if (memories.length === 0) {
    return {
      npcId,
      behavior: 'neutrality',
      confidence: 0,
      influencingMemories: [],
    };
  }

  let avgWeight = 0;
  const strongMemories: string[] = [];

  for (const m of memories) {
    avgWeight += m.emotionalWeight;
    if (m.emotionalWeight > 0.7) {
      strongMemories.push(m.id);
    }
  }
  avgWeight /= memories.length;

  let behavior: MemoryBehavior = 'neutrality';
  if (avgWeight > 0.6) {
    behavior = 'friendship';
  } else if (avgWeight > 0.3) {
    behavior = 'trust';
  } else if (avgWeight < -0.3) {
    behavior = 'fear';
  } else if (avgWeight < -0.6) {
    behavior = 'hostility';
  }

  return {
    npcId,
    behavior,
    confidence: Math.min(1, avgWeight + 0.5),
    influencingMemories: strongMemories,
  };
}
