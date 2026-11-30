// <SPEC-ID>-R003
// spec: GAME-SCALE-ARCHITECTURE-R003
// Player routing — routes a player's connection to the correct server shard.

import type { PlayerId, ShardId, ServerId, Mesh, Shard } from '../types.ts';

export interface RoutingResult {
  playerId: PlayerId;
  assignedShardId: ShardId;
  assignedServerId: ServerId;
  shardFull: boolean;
}

/** Routes players to the optimal shard based on load and geography. */
export class PlayerRouter {
  constructor(private mesh: Mesh) {}

  /** Find the best shard for a new player. */
  findBestShard(
    playerId: PlayerId,
    preferredRegionX: number,
    preferredRegionY: number,
  ): RoutingResult | null {
    const nodes = this.mesh.getAllNodes();
    let best: { shard: Shard; serverId: ServerId; score: number } | null = null;

    for (const node of nodes) {
      const shard = this.mesh.getNode(node.shardId) ? node : undefined;
      // Get the shard via the mesh
    }

    // Iterate all nodes and evaluate capacity
    for (const node of nodes) {
      const used = node.playerCount;
      const capacity = node.capacity;
      if (used >= capacity) continue;

      // Prefer shards that can hold this player
      const score = capacity - used;
      if (!best || score > best.score) {
        best = {
          shard: { id: node.shardId, region: { minX: 0, minY: 0, maxX: 512, maxY: 512 } } as Shard,
          serverId: node.id,
          score,
        };
      }
    }

    if (!best) {
      return { playerId, assignedShardId: '', assignedServerId: '', shardFull: true };
    }

    return {
      playerId,
      assignedShardId: best.shard.id,
      assignedServerId: best.serverId,
      shardFull: false,
    };
  }

  /** Route a player to a specific shard. */
  routeToShard(playerId: PlayerId, shardId: ShardId): RoutingResult {
    const serverId = this.mesh.getServerForShard(shardId);
    if (!serverId) {
      throw new Error(`No server assigned to shard ${shardId}`);
    }
    const node = this.mesh.getNode(serverId);
    if (!node) {
      throw new Error(`Server ${serverId} not found in mesh`);
    }
    return {
      playerId,
      assignedShardId: shardId,
      assignedServerId: serverId,
      shardFull: node.playerCount >= node.capacity,
    };
  }
}
