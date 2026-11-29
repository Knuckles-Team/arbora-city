// spec: GAME-SCALE-ARCHITECTURE-R008
// spec: GAME-SCALE-HUMAN-PLAYERS-R001
// spec: GAME-SCALE-HUMAN-PLAYERS-R012
// Human distribution — distributes human players across meshed server shards.

import type { PlayerId, ShardId, HumanPlayerState } from './types.js';
import { PlayerStatus } from './types.js';

export interface HumanDistributionResult {
  playerId: PlayerId;
  shardId: ShardId;
  assigned: boolean;
}

/** Distributes human players across server shards. */
export class HumanPlayerDistributor {
  private distribution = new Map<PlayerId, ShardId>();
  private states = new Map<PlayerId, HumanPlayerState>();
  private nextIndex = 0;

  /** Assign a human player to the next available shard. */
  distribute(
    playerId: PlayerId,
    shardIds: ShardId[],
    position: { x: number; y: number; z: number },
  ): HumanDistributionResult {
    if (shardIds.length === 0) return { playerId, shardId: '', assigned: false };
    const shardId = shardIds[this.nextIndex % shardIds.length];
    this.nextIndex++;
    this.states.set(playerId, {
      playerId,
      shardId,
      position,
      status: PlayerStatus.CONNECTED,
      inventory: { items: [], maxSlots: 50 },
      stats: { kills: 0, deaths: 0, score: 0, playTimeSeconds: 0 },
      connectedAt: Date.now(),
    });
    this.distribution.set(playerId, shardId);
    return { playerId, shardId, assigned: true };
  }

  /** The state recorded when a player was distributed, if any. */
  getState(playerId: PlayerId): HumanPlayerState | undefined {
    return this.states.get(playerId);
  }

  /** Distribute a batch of human players. */
  distributeBatch(
    playerIds: PlayerId[],
    shardIds: ShardId[],
    position: { x: number; y: number; z: number },
  ): HumanDistributionResult[] {
    return playerIds.map(id => this.distribute(id, shardIds, position));
  }

  /** Get shard assignment for a player. */
  getPlayerShard(playerId: PlayerId): ShardId | undefined {
    return this.distribution.get(playerId);
  }

  /** Get all players on a shard. */
  getPlayersOnShard(shardId: ShardId): PlayerId[] {
    return Array.from(this.distribution.entries())
      .filter(([, s]) => s === shardId)
      .map(([id]) => id);
  }

  /** Total players distributed. */
  totalDistributed(): number {
    return this.distribution.size;
  }

  /** Remove a player assignment. */
  removePlayer(playerId: PlayerId): void {
    this.distribution.delete(playerId);
  }
}
