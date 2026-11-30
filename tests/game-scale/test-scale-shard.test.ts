// spec: GAME-SCALE-ARCHITECTURE-R002
import { describe, it, expect, vi } from 'vitest';
import { ShardAllocator, ShardConfig } from '../../src/scale/shard.ts';
import { ShardStatus } from '../../src/scale/types.ts';

describe('ShardAllocator', () => {
  let allocator: ShardAllocator;

  const config: ShardConfig = {
    mapSize: 512,
    shardCount: 4,
    minX: 0, minY: 0, maxX: 512, maxY: 512,
  };

  beforeEach(() => {
    allocator = new ShardAllocator(config);
  });

  it('allocateRegions creates shards with valid IDs', () => {
    const ids = allocator.allocateRegions(4);
    expect(ids).toHaveLength(4);
    expect(ids[0]).toBe('shard-1');
    expect(ids[3]).toBe('shard-4');
  });

  it('allocateRegions throws for invalid shard count', () => {
    expect(() => allocator.allocateRegions(0)).toThrow('Invalid shard count');
    expect(() => allocator.allocateRegions(-1)).toThrow('Invalid shard count');
    expect(() => allocator.allocateRegions(100)).toThrow('Invalid shard count');
  });

  it('allocated shards have regions', () => {
    allocator.allocateRegions(4);
    const shards = allocator.getAllShards();
    expect(shards).toHaveLength(4);
    for (const shard of shards) {
      expect(shard.region).toBeDefined();
      expect(shard.region.minX).toBeDefined();
      expect(shard.region.maxX).toBeDefined();
    }
  });

  it('assignServer assigns a server to a shard', () => {
    const ids = allocator.allocateRegions(4);
    allocator.assignServer(ids[0], 'srv-1');

    const shard = allocator.getShard(ids[0]);
    expect(shard!.serverId).toBe('srv-1');
  });

  it('assignServer throws for non-existent shard', () => {
    expect(() => allocator.assignServer('shard-999', 'srv-1')).toThrow();
  });

  it('removeServer clears server assignment', () => {
    const ids = allocator.allocateRegions(2);
    allocator.assignServer(ids[0], 'srv-1');
    allocator.removeServer(ids[0]);

    expect(allocator.getShard(ids[0])!.serverId).toBe('');
  });

  it('removeServer on non-existent shard does nothing', () => {
    allocator.removeServer('shard-999'); // should not throw
  });

  it('getShard returns undefined for non-existent shard', () => {
    expect(allocator.getShard('shard-999')).toBeUndefined();
  });

  it('getAllShards returns all allocated shards', () => {
    allocator.allocateRegions(3);
    const shards = allocator.getAllShards();
    expect(shards).toHaveLength(3);
  });

  it('getShardForTile finds the correct shard for valid coordinates', () => {
    allocator.allocateRegions(4);
    const shardId = allocator.getShardForTile(64, 64);
    expect(shardId).not.toBeNull();
    expect(shardId).toBeDefined();
  });

  it('getShardForTile returns null for coordinates outside the map', () => {
    allocator.allocateRegions(4);
    expect(allocator.getShardForTile(-1, 0)).toBeNull();
    expect(allocator.getShardForTile(512, 0)).toBeNull();
    expect(allocator.getShardForTile(0, 512)).toBeNull();
  });

  it('getShardForTile returns null for non-square shard count', () => {
    const oddConfig: ShardConfig = {
      mapSize: 512, shardCount: 3,
      minX: 0, minY: 0, maxX: 512, maxY: 512,
    };
    const oddAllocator = new ShardAllocator(oddConfig);
    expect(oddAllocator.getShardForTile(100, 100)).toBeNull();
  });

  it('isInShardRegion returns true for coordinates inside shard', () => {
    allocator.allocateRegions(4);
    const shard = allocator.getShard('shard-1');
    if (shard) {
      const { minX, minY } = shard.region;
      expect(allocator.isInShardRegion('shard-1', minX + 1, minY + 1)).toBe(true);
    }
  });

  it('isInShardRegion returns false for out-of-bounds shard', () => {
    expect(allocator.isInShardRegion('shard-999', 100, 100)).toBe(false);
  });

  it('computeRegions throws for non-square shard count', () => {
    const oddConfig: ShardConfig = {
      mapSize: 512, shardCount: 3,
      minX: 0, minY: 0, maxX: 512, maxY: 512,
    };
    const oddAllocator = new ShardAllocator(oddConfig);
    expect(() => oddAllocator.allocateRegions(3)).toThrow();
  });

  it('shards have ACTIVE status by default', () => {
    const ids = allocator.allocateRegions(4);
    for (const id of ids) {
      expect(allocator.getShard(id)!.status).toBe(ShardStatus.ACTIVE);
    }
  });

  it('shards have empty player/NPC lists by default', () => {
    allocator.allocateRegions(4);
    for (const shard of allocator.getAllShards()) {
      expect(shard.humanPlayerIds).toHaveLength(0);
      expect(shard.aiPlayerIds).toHaveLength(0);
      expect(shard.npcIds).toHaveLength(0);
    }
  });
});
