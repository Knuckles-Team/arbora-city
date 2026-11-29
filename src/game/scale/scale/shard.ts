// spec: GAME-SCALE-ARCHITECTURE-R002
// City sharding — divides the 512x512 tile map across server shards.

import type { ShardId, Shard, ShardRegion, ServerId } from './types.js';
import { ShardStatus } from './types.js';

export interface ShardConfig {
  mapSize: number;
  shardCount: number;
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/**
 * Shard the city tile map across multiple servers.
 * Divides the grid into equal rectangular regions.
 */
export class ShardAllocator {
  private shards = new Map<ShardId, Shard>();
  private nextShardId = 1;

  private config: ShardConfig;

  constructor(config: ShardConfig) {
    this.config = config;
  }

  /** Allocate shard regions for the given count. */
  allocateRegions(shardCount: number): ShardId[] {
    if (shardCount > this.config.shardCount || shardCount < 1) {
      throw new Error('Invalid shard count');
    }
    const ids: ShardId[] = [];
    const regions = this.computeRegions(shardCount);
    for (let i = 0; i < shardCount; i++) {
      const shardId = `shard-${this.nextShardId++}`;
      const shard: Shard = {
        id: shardId,
        region: regions[i],
        serverId: '',
        status: ShardStatus.ACTIVE,
        humanPlayerIds: [],
        aiPlayerIds: [],
        npcIds: [],
      };
      this.shards.set(shardId, shard);
      ids.push(shardId);
    }
    return ids;
  }

  /** Assign a server to a shard. */
  assignServer(shardId: ShardId, serverId: ServerId): void {
    const shard = this.shards.get(shardId);
    if (!shard) throw new Error(`Shard ${shardId} not found`);
    shard.serverId = serverId;
  }

  /** Remove a server assignment from a shard. */
  removeServer(shardId: ShardId): void {
    const shard = this.shards.get(shardId);
    if (shard) {
      shard.serverId = '';
    }
  }

  /** Get a shard by ID. */
  getShard(shardId: ShardId): Shard | undefined {
    return this.shards.get(shardId);
  }

  /** Get all shards. */
  getAllShards(): Shard[] {
    return Array.from(this.shards.values());
  }

  /** Determine which shard a tile coordinate belongs to. */
  getShardForTile(tx: number, ty: number): ShardId | null {
    const { minX, minY, maxX, maxY } = this.config;
    if (tx < minX || tx >= maxX || ty < minY || ty >= maxY) return null;
    const shardCount = Math.sqrt(this.config.shardCount);
    if (shardCount * shardCount !== this.config.shardCount) return null;
    const regionWidth = (maxX - minX) / shardCount;
    const regionHeight = (maxY - minY) / shardCount;
    const sx = Math.floor((tx - minX) / regionWidth);
    const sy = Math.floor((ty - minY) / regionHeight);
    if (sx < 0 || sx >= shardCount || sy < 0 || sy >= shardCount) return null;
    const index = sy * shardCount + sx;
    const shards = Array.from(this.shards.values());
    if (index < shards.length) return shards[index].id;
    return null;
  }

  /** Check if a tile falls within a shard's region. */
  isInShardRegion(shardId: ShardId, tx: number, ty: number): boolean {
    const shard = this.shards.get(shardId);
    if (!shard) return false;
    return (
      tx >= shard.region.minX &&
      tx < shard.region.maxX &&
      ty >= shard.region.minY &&
      ty < shard.region.maxY
    );
  }

  private computeRegions(count: number): ShardRegion[] {
    const { minX, minY, maxX, maxY, shardCount } = this.config;
    const shardCountPerSide = Math.sqrt(shardCount);
    if (shardCountPerSide * shardCountPerSide !== shardCount) {
      throw new Error('Shard count must be a perfect square');
    }
    const width = (maxX - minX) / shardCountPerSide;
    const height = (maxY - minY) / shardCountPerSide;
    const regions: ShardRegion[] = [];
    for (let sy = 0; sy < shardCountPerSide; sy++) {
      for (let sx = 0; sx < shardCountPerSide; sx++) {
        regions.push({
          minX: minX + sx * width,
          minY: minY + sy * height,
          maxX: minX + (sx + 1) * width,
          maxY: minY + (sy + 1) * height,
        });
      }
    }
    return regions.slice(0, count);
  }
}
export type { ShardRegion } from './types.js';
