// GAME-NPC-GOSSIPS-R004

/**
 * Gossip decay over time.
 * GAME-NPC-GOSSIPS-R004
 */

import { getAllGossip, removeGossip } from './generate.js';

export interface GossipDecayResult {
  totalGossips: number;
  decayedCount: number;
  removedIds: string[];
}

/**
 * Decay gossip over time.
 * GAME-NPC-GOSSIPS-R004
 */
export function decayGossip(
  maxAgeMs: number = 3600000 // 1 hour default
): GossipDecayResult {
  const now = Date.now();
  const active = getAllGossip();
  const removed: string[] = [];

  for (const gossip of active) {
    const age = now - gossip.createdAt;
    if (age > maxAgeMs) {
      removed.push(gossip.id);
      removeGossip(gossip.id);
    }
  }

  return {
    totalGossips: active.length,
    decayedCount: removed.length,
    removedIds: removed,
  };
}

/**
 * Partial decay by percentage.
 * GAME-NPC-GOSSIPS-R004
 */
export function partialDecay(pct: number): GossipDecayResult {
  const active = getAllGossip();
  const count = Math.floor(active.length * pct);
  const removed: string[] = [];

  for (let i = 0; i < count && i < active.length; i++) {
    removeGossip(active[i].id);
    removed.push(active[i].id);
  }

  return {
    totalGossips: active.length,
    decayedCount: removed.length,
    removedIds: removed,
  };
}
