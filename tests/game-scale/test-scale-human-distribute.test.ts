// spec: GAME-SCALE-HUMAN-PLAYERS-R001
// spec: GAME-SCALE-HUMAN-PLAYERS-R002
// spec: GAME-SCALE-HUMAN-PLAYERS-R003
// spec: GAME-SCALE-HUMAN-PLAYERS-R004
// spec: GAME-SCALE-HUMAN-PLAYERS-R005
// spec: GAME-SCALE-HUMAN-PLAYERS-R006
// spec: GAME-SCALE-HUMAN-PLAYERS-R007
// spec: GAME-SCALE-HUMAN-PLAYERS-R008
// spec: GAME-SCALE-HUMAN-PLAYERS-R009
// spec: GAME-SCALE-HUMAN-PLAYERS-R010
// spec: GAME-SCALE-HUMAN-PLAYERS-R011
// spec: GAME-SCALE-HUMAN-PLAYERS-R012
// spec: GAME-SCALE-ARCHITECTURE-R008
import { describe, it, expect } from 'vitest';
import { HumanPlayerDistributor, HumanDistributionResult } from '../../src/scale/human-distribute.ts';

describe('HumanPlayerDistributor', () => {
  let distributor: HumanPlayerDistributor;

  beforeEach(() => {
    distributor = new HumanPlayerDistributor();
  });

  it('distribute assigns player to the first shard', () => {
    const result = distributor.distribute('player-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    expect(result.assigned).toBe(true);
    expect(result.shardId).toBe('shard-1');
  });

  it('distribute round-robins across shards', () => {
    const r1 = distributor.distribute('player-1', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r2 = distributor.distribute('player-2', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r3 = distributor.distribute('player-3', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });
    const r4 = distributor.distribute('player-4', ['shard-1', 'shard-2', 'shard-3'], { x: 0, y: 0, z: 0 });

    expect(r1.shardId).toBe('shard-1');
    expect(r2.shardId).toBe('shard-2');
    expect(r3.shardId).toBe('shard-3');
    expect(r4.shardId).toBe('shard-1');
  });

  it('distribute returns unassigned for no shards', () => {
    const result = distributor.distribute('player-1', [], { x: 0, y: 0, z: 0 });
    expect(result.assigned).toBe(false);
    expect(result.shardId).toBe('');
  });

  it('distributeBatch distributes all players', () => {
    const results = distributor.distributeBatch(
      ['player-1', 'player-2', 'player-3'],
      ['shard-1', 'shard-2'],
      { x: 0, y: 0, z: 0 },
    );
    expect(results).toHaveLength(3);
    for (const r of results) {
      expect(r.assigned).toBe(true);
    }
  });

  it('getPlayerShard returns assigned shard', () => {
    distributor.distribute('player-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    expect(distributor.getPlayerShard('player-1')).toBe('shard-1');
  });

  it('getPlayerShard returns undefined for unknown player', () => {
    expect(distributor.getPlayerShard('unknown-player')).toBeUndefined();
  });

  it('getPlayersOnShard returns players on a shard', () => {
    distributor.distribute('player-1', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    distributor.distribute('player-2', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });
    distributor.distribute('player-3', ['shard-1', 'shard-2'], { x: 0, y: 0, z: 0 });

    const onShard1 = distributor.getPlayersOnShard('shard-1');
    expect(onShard1).toContain('player-1');
    expect(onShard1).toContain('player-3');
    expect(onShard1).not.toContain('player-2');
  });

  it('getPlayersOnShard returns empty for unknown shard', () => {
    expect(distributor.getPlayersOnShard('unknown-shard')).toEqual([]);
  });

  it('totalDistributed returns correct count', () => {
    distributor.distribute('player-1', ['shard-1'], { x: 0, y: 0, z: 0 });
    distributor.distribute('player-2', ['shard-1'], { x: 0, y: 0, z: 0 });
    expect(distributor.totalDistributed()).toBe(2);
  });

  it('removePlayer removes a player assignment', () => {
    distributor.distribute('player-1', ['shard-1'], { x: 0, y: 0, z: 0 });
    distributor.removePlayer('player-1');

    expect(distributor.getPlayerShard('player-1')).toBeUndefined();
    expect(distributor.totalDistributed()).toBe(0);
  });

  it('HumanDistributionResult has all required fields', () => {
    const result: HumanDistributionResult = { playerId: 'player-1', shardId: 'shard-1', assigned: true };
    expect(result.assigned).toBe(true);
  });
});
