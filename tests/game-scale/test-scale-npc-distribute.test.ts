// spec: GAME-SCALE-ARCHITECTURE-R006
import { describe, it, expect } from 'vitest';
import { NpcDistributor, NpcDistributionResult } from '../../src/scale/npc-distribute.ts';

describe('NpcDistributor', () => {
  let distributor: NpcDistributor;

  beforeEach(() => {
    distributor = new NpcDistributor();
  });

  it('distributeNpc assigns NPC to the first shard', () => {
    const result = distributor.distributeNpc('npc-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    expect(result.assigned).toBe(true);
    expect(result.shardId).toBe('shard-1');
  });

  it('distributeNpc round-robins across shards', () => {
    const r1 = distributor.distributeNpc('npc-1', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r2 = distributor.distributeNpc('npc-2', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r3 = distributor.distributeNpc('npc-3', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r4 = distributor.distributeNpc('npc-4', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });

    expect(r1.shardId).toBe('shard-1');
    expect(r2.shardId).toBe('shard-2');
    expect(r3.shardId).toBe('shard-3');
    expect(r4.shardId).toBe('shard-1');
  });

  it('distributeNpc returns unassigned for no shards', () => {
    const result = distributor.distributeNpc('npc-1', [], { x: 0, y: 0, z: 0 });
    expect(result.assigned).toBe(false);
    expect(result.shardId).toBe('');
  });

  it('distributeBatch distributes all NPCs', () => {
    const results = distributor.distributeBatch(
      ['npc-1', 'npc-2', 'npc-3'],
      ['shard-1', 'shard-2'],
    );
    expect(results).toHaveLength(3);
    for (const r of results) {
      expect(r.assigned).toBe(true);
    }
  });

  it('getNpcShard returns assigned shard', () => {
    distributor.distributeNpc('npc-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    expect(distributor.getNpcShard('npc-1')).toBe('shard-1');
  });

  it('getNpcShard returns undefined for unknown NPC', () => {
    expect(distributor.getNpcShard('unknown-npc')).toBeUndefined();
  });

  it('getNpcsOnShard returns NPCs on a shard', () => {
    distributor.distributeNpc('npc-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    distributor.distributeNpc('npc-2', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    distributor.distributeNpc('npc-3', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });

    const onShard1 = distributor.getNpcsOnShard('shard-1');
    expect(onShard1).toContain('npc-1');
    expect(onShard1).toContain('npc-3');
    expect(onShard1).not.toContain('npc-2');
  });

  it('getNpcsOnShard returns empty for unknown shard', () => {
    expect(distributor.getNpcsOnShard('unknown-shard')).toEqual([]);
  });

  it('totalAssigned returns correct count', () => {
    distributor.distributeNpc('npc-1', ['shard-1'], { x: 0, y: 0, z: 0 });
    distributor.distributeNpc('npc-2', ['shard-1'], { x: 0, y: 0, z: 0 });
    expect(distributor.totalAssigned()).toBe(2);
  });

  it('NpcDistributionResult has all fields', () => {
    const result: NpcDistributionResult = { npcId: 'npc-1', shardId: 'shard-1', assigned: true };
    expect(result.assigned).toBe(true);
  });
});
