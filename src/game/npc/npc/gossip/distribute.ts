// GAME-NPC-GOSSIPS-R002

/**
 * Distribute gossip to nearby NPCs.
 * GAME-NPC-GOSSIPS-R002
 */

import type { NpcId } from '../base-types.js';
import { getGossip, getAllGossip } from './generate.js';

export interface GossipDistribution {
  gossipId: string;
  recipients: NpcId[];
  spreadCount: number;
}

/**
 * Distribute gossip to nearby NPCs.
 * GAME-NPC-GOSSIPS-R002
 */
export function distributeGossip(
  gossipId: string,
  recipients: NpcId[]
): GossipDistribution {
  const gossip = getGossip(gossipId);
  if (!gossip || !gossip.active) {
    return { gossipId, recipients: [], spreadCount: 0 };
  }

  gossip.spreadCount += recipients.length;
  return {
    gossipId,
    recipients: [...recipients],
    spreadCount: gossip.spreadCount,
  };
}

export function distributeAllActive(
  allRecipients: Map<NpcId, boolean>
): GossipDistribution[] {
  const results: GossipDistribution[] = [];
  for (const gossip of getAllGossip()) {
    const recipients: NpcId[] = [];
    for (const [npcId] of allRecipients) {
      if (npcId !== gossip.creatorId) {
        recipients.push(npcId);
      }
    }
    results.push(distributeGossip(gossip.id, recipients));
  }
  return results;
}
