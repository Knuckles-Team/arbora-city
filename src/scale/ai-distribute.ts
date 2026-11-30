// <SPEC-ID>-R007
// spec: GAME-SCALE-AI-PLAYERS-R015
// spec: GAME-SCALE-ARCHITECTURE-R007
// AI distribution — distributes AI player simulation across server shards.

import type { AiPlayerId, ShardId, AiPlayerState, AiRole } from '../types.ts';

export interface AiDistributionResult {
  aiPlayerId: AiPlayerId;
  shardId: ShardId;
  assigned: boolean;
}

/** Distributes AI players across meshed server shards. */
export class AiPlayerDistributor {
  private distribution = new Map<AiPlayerId, ShardId>();
  private nextIndex = 0;

  /** Assign an AI player to the next shard in round-robin order. */
  distribute(
    aiPlayerId: AiPlayerId,
    shardIds: ShardId[],
    role: AiRole,
  ): AiDistributionResult {
    if (shardIds.length === 0) return { aiPlayerId, shardId: '', assigned: false };
    const shardId = shardIds[this.nextIndex % shardIds.length];
    this.nextIndex++;
    const state: AiPlayerState = {
      aiPlayerId,
      shardId,
      position: { x: 0, y: 0, z: 0 },
      role,
      status: 'CONNECTED' as never,
      profile: { aggression: 0.5, intelligence: 0.5, role, preferredVehicle: 'NONE' as never, socialLevel: 0.5, missionAffinity: 0.5 },
      currentAction: 'IDLE' as never,
      targetId: null,
      vehicleType: 'NONE' as never,
      alive: true,
      spawnedAt: Date.now(),
      respawnTimer: 0,
    };
    this.distribution.set(aiPlayerId, shardId);
    return { aiPlayerId, shardId, assigned: true };
  }

  /** Distribute a batch of AI players. */
  distributeBatch(
    aiIds: AiPlayerId[],
    shardIds: ShardId[],
    role: AiRole,
  ): AiDistributionResult[] {
    return aiIds.map(id => this.distribute(id, shardIds, role));
  }

  /** Get shard assignment for an AI player. */
  getAiShard(aiPlayerId: AiPlayerId): ShardId | undefined {
    return this.distribution.get(aiPlayerId);
  }

  /** Get all AI players on a shard. */
  getAiPlayersOnShard(shardId: ShardId): AiPlayerId[] {
    return Array.from(this.distribution.entries())
      .filter(([, s]) => s === shardId)
      .map(([id]) => id);
  }

  /** Total AI players distributed. */
  totalDistributed(): number {
    return this.distribution.size;
  }

  /** Remove an AI player assignment. */
  removeAiPlayer(aiPlayerId: AiPlayerId): void {
    this.distribution.delete(aiPlayerId);
  }
}
