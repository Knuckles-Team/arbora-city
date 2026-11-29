// GAME-NPC-GOSSIPS-R003

/**
 * Modify reputation based on gossip received.
 * GAME-NPC-GOSSIPS-R003
 */

import type { NpcId } from '../base-types.js';
import { getGossip } from './generate.js';

export interface ReputationChange {
  gossipId: string;
  npcId: NpcId;
  change: number;
  newTotal: number;
}

const reputationMap = new Map<NpcId, number>();

/**
 * Modify reputation based on gossip received.
 * GAME-NPC-GOSSIPS-R003
 */
export function modifyReputationOnGossip(
  npcId: NpcId,
  gossipId: string
): ReputationChange {
  const gossip = getGossip(gossipId);
  if (!gossip) {
    return { gossipId, npcId, change: 0, newTotal: 0 };
  }

  // Positive gossip increases reputation, negative decreases
  const isPositive = gossip.topic !== 'crime' && gossip.topic !== 'theft';
  const change = isPositive ? 1 : -1;

  const current = reputationMap.get(npcId) || 0;
  const newTotal = current + change;
  reputationMap.set(npcId, newTotal);

  return {
    gossipId,
    npcId,
    change,
    newTotal,
  };
}

export function getGossipReputation(npcId: NpcId): number {
  return reputationMap.get(npcId) || 0;
}

export function setGossipReputation(npcId: NpcId, value: number): void {
  reputationMap.set(npcId, value);
}

export function clearGossipReputation(npcId: NpcId): void {
  reputationMap.delete(npcId);
}
