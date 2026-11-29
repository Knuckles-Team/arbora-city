// GAME-NPC-GOSSIPS-R001

/**
 * Gossip generation based on player actions.
 * GAME-NPC-GOSSIPS-R001
 */

import type { NpcId } from '../base-types.js';

export interface GossipEntry {
  id: string;
  topic: string;
  content: string;
  creatorId: NpcId;
  createdAt: number;
  spreadCount: number;
  decayRate: number;
  active: boolean;
}

const gossipPool: GossipEntry[] = [];
let gossipIdCounter = 0;

/**
 * Generate gossip based on player actions.
 * GAME-NPC-GOSSIPS-R001
 */
export function generateGossip(
  creatorId: NpcId,
  topic: string,
  content: string
): GossipEntry {
  const entry: GossipEntry = {
    id: `gossip-${++gossipIdCounter}`,
    topic,
    content,
    creatorId,
    createdAt: Date.now(),
    spreadCount: 0,
    decayRate: 0.01,
    active: true,
  };
  gossipPool.push(entry);
  return entry;
}

export function getGossip(id: string): GossipEntry | undefined {
  return gossipPool.find(g => g.id === id);
}

export function getAllGossip(): GossipEntry[] {
  return gossipPool.filter(g => g.active);
}

export function getGossipByCreator(creatorId: NpcId): GossipEntry[] {
  return gossipPool.filter(g => g.creatorId === creatorId && g.active);
}

export function removeGossip(id: string): boolean {
  const idx = gossipPool.findIndex(g => g.id === id);
  if (idx >= 0) {
    gossipPool[idx].active = false;
    return true;
  }
  return false;
}

export function clearInactive(): void {
  for (const g of gossipPool) {
    if (!g.active) {
      gossipPool.splice(gossipPool.indexOf(g), 1);
    }
  }
}
