// spec: GAME-SCALE-ARCHITECTURE-R005
// Cross-shard handling — handles a player moving between server shards.

import type { PlayerId, ShardId, ServerId } from './types.js';
import type { Mesh } from './mesh.js';
import { StateSync } from './sync';

export interface CrossShardTransfer {
  playerId: PlayerId;
  fromShardId: ShardId;
  fromServerId: ServerId;
  toShardId: ShardId;
  toServerId: ServerId;
  position: { x: number; y: number; z: number };
  transferred: boolean;
}

/** Handles transferring a player between shards. */
export class CrossShardHandler {
  private mesh: Mesh;
  private stateSync: StateSync;

  constructor(mesh: Mesh, stateSync: StateSync) {
    this.mesh = mesh;
    this.stateSync = stateSync;
  }

  /** Transfer a player from one shard to another. */
  transfer(
    playerId: PlayerId,
    fromShardId: ShardId,
    toShardId: ShardId,
    position: { x: number; y: number; z: number },
  ): CrossShardTransfer {
    const fromServerId = this.mesh.getServerForShard(fromShardId);
    if (!fromServerId) throw new Error(`Shard ${fromShardId} has no server`);

    const toServerId = this.mesh.getServerForShard(toShardId);
    if (!toServerId) throw new Error(`Shard ${toShardId} has no server`);

    // Sync state to new shard
    this.stateSync.queueForShard(toShardId, {
      shardId: toShardId,
      entityType: 'player',
      entityId: playerId,
      snapshot: { position },
      timestamp: Date.now(),
    });

    // Remove player count from source shard
    this.mesh.updatePlayerCount(fromShardId, -1);

    return {
      playerId,
      fromShardId,
      fromServerId,
      toShardId,
      toServerId,
      position,
      transferred: true,
    };
  }

  /** Check if a player state was transferred. */
  wasTransferred(result: CrossShardTransfer): boolean {
    return result.transferred;
  }
}
