// spec: GAME-SCALE-AI-PLAYERS-R015
// spec: GAME-SCALE-ARCHITECTURE-R007
import { describe, it, expect } from 'vitest';
import { AiPlayerDistributor, AiDistributionResult } from '../../src/scale/ai-distribute.ts';
import { AiRole } from '../../src/scale/types.ts';

describe('AiPlayerDistributor', () => {
  let distributor: AiPlayerDistributor;

  beforeEach(() => {
    distributor = new AiPlayerDistributor();
  });

  it('distribute assigns AI player to the first shard', () => {
    const result = distributor.distribute('ai-1', ['shard-1', 'shard-2'], AiRole.CIVILIAN);
    expect(result.assigned).toBe(true);
    expect(result.shardId).toBe('shard-1');
  });

  it('distribute round-robins across shards', () => {
    const r1 = distributor.distribute('ai-1', ['shard-1', 'shard-2'], AiRole.CIVILIAN);
    const r2 = distributor.distribute('ai-2', ['shard-1', 'shard-2'], AiRole.CIVILIAN);

    expect(r1.shardId).toBe('shard-1');
    expect(r2.shardId).toBe('shard-2');
  });

  it('distribute returns unassigned for no shards', () => {
    const result = distributor.distribute('ai-1', [], AiRole.CIVILIAN);
    expect(result.assigned).toBe(false);
    expect(result.shardId).toBe('');
  });

  it('distributeBatch distributes all AI players', () => {
    const results = distributor.distributeBatch(
      ['ai-1', 'ai-2', 'ai-3'],
      ['shard-1', 'shard-2'],
      AiRole.POLICE,
    );
    expect(results).toHaveLength(3);
    for (const r of results) {
      expect(r.assigned).toBe(true);
    }
  });

  it('getAiShard returns assigned shard', () => {
    distributor.distribute('ai-1', ['shard-1', 'shard-2'], AiRole.CIVILIAN);
    expect(distributor.getAiShard('ai-1')).toBe('shard-1');
  });

  it('getAiShard returns undefined for unknown AI', () => {
    expect(distributor.getAiShard('unknown-ai')).toBeUndefined();
  });

  it('getAiPlayersOnShard returns AI players on a shard', () => {
    distributor.distribute('ai-1', ['shard-1', 'shard-2'], AiRole.CIVILIAN);
    distributor.distribute('ai-2', ['shard-1', 'shard-2'], AiRole.POLICE);
    distributor.distribute('ai-3', ['shard-1', 'shard-2'], AiRole.CIVILIAN);

    const onShard1 = distributor.getAiPlayersOnShard('shard-1');
    expect(onShard1).toContain('ai-1');
    expect(onShard1).toContain('ai-3');
    expect(onShard1).not.toContain('ai-2');
  });

  it('getAiPlayersOnShard returns empty for unknown shard', () => {
    expect(distributor.getAiPlayersOnShard('unknown-shard')).toEqual([]);
  });

  it('totalDistributed returns correct count', () => {
    distributor.distribute('ai-1', ['shard-1'], AiRole.CIVILIAN);
    distributor.distribute('ai-2', ['shard-1'], AiRole.POLICE);
    expect(distributor.totalDistributed()).toBe(2);
  });

  it('removeAiPlayer removes an AI player assignment', () => {
    distributor.distribute('ai-1', ['shard-1'], AiRole.CIVILIAN);
    distributor.removeAiPlayer('ai-1');

    expect(distributor.getAiShard('ai-1')).toBeUndefined();
    expect(distributor.totalDistributed()).toBe(0);
  });

  it('AiDistributionResult has all required fields', () => {
    const result: AiDistributionResult = { aiPlayerId: 'ai-1', shardId: 'shard-1', assigned: true };
    expect(result.assigned).toBe(true);
  });
});
