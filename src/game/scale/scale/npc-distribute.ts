// spec: GAME-SCALE-ARCHITECTURE-R006
// NPC distribution — distributes NPC simulation across all server shards.

import type { ShardId, NpcState } from './types.js';

export interface NpcDistributionResult {
  npcId: string;
  shardId: ShardId;
  assigned: boolean;
}

/** Distributes NPCs evenly across all active shards. */
export class NpcDistributor {
  private distribution = new Map<string, ShardId>();
  private states = new Map<string, NpcState>();

  /** Distribute a single NPC to the next available shard. */
  distributeNpc(
    npcId: string,
    shardIds: ShardId[],
    position: { x: number; y: number; z: number },
  ): NpcDistributionResult {
    if (shardIds.length === 0) return { npcId, shardId: '', assigned: false };
    const shardId = shardIds[this.distribution.size % shardIds.length];
    this.states.set(npcId, { id: npcId, shardId, position, isAlive: true, lastSeenAt: Date.now() });
    this.distribution.set(npcId, shardId);
    return { npcId, shardId, assigned: true };
  }

  /** The distribution record for an NPC, if it was distributed. */
  getState(npcId: string): NpcState | undefined {
    return this.states.get(npcId);
  }

  /** Distribute multiple NPCs across shards. */
  distributeBatch(
    npcIds: string[],
    shardIds: ShardId[],
  ): NpcDistributionResult[] {
    return npcIds.map(id => this.distributeNpc(id, shardIds, { x: 0, y: 0, z: 0 }));
  }

  /** Get which shard an NPC is assigned to. */
  getNpcShard(npcId: string): ShardId | undefined {
    return this.distribution.get(npcId);
  }

  /** Get all NPCs assigned to a shard. */
  getNpcsOnShard(shardId: ShardId): string[] {
    return Array.from(this.distribution.entries())
      .filter(([, s]) => s === shardId)
      .map(([id]) => id);
  }

  /** Get total NPCs assigned. */
  totalAssigned(): number {
    return this.distribution.size;
  }
}
