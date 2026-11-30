// spec: GAME-SCALE-ARCHITECTURE-R004
import { describe, it, expect, vi } from 'vitest';
import { StateSync, SyncEvent, SyncResult } from '../../src/scale/sync.ts';
import { Bus } from '../../src/scale/bus.ts';

describe('StateSync', () => {
  let bus: Bus;
  let sync: StateSync;

  beforeEach(() => {
    bus = new Bus();
    sync = new StateSync(bus);
  });

  it('broadcastState publishes to the message bus', () => {
    const handler = vi.fn();
    bus.subscribe('state.sync', handler, 'srv-1');

    sync.broadcastState('shard-1', 'srv-1', {
      shardId: 'shard-2',
      entityType: 'player',
      entityId: 'player-1',
      snapshot: { x: 10, y: 20 },
      timestamp: Date.now(),
    });

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('queueForShard adds an event to the queue', () => {
    sync.queueForShard('shard-1', {
      shardId: 'shard-1',
      entityType: 'npc',
      entityId: 'npc-1',
      snapshot: { x: 100 },
      timestamp: Date.now(),
    });
    // After flush, the queue should be empty
    const result = sync.flush('shard-1');
    expect(result.entitiesSynced).toBe(1);
  });

  it('flush sends all queued events for a shard', () => {
    sync.queueForShard('shard-1', {
      shardId: 'shard-1', entityType: 'player', entityId: 'p1',
      snapshot: {}, timestamp: Date.now(),
    });
    sync.queueForShard('shard-1', {
      shardId: 'shard-1', entityType: 'player', entityId: 'p2',
      snapshot: {}, timestamp: Date.now(),
    });

    const result = sync.flush('shard-1');
    expect(result.entitiesSynced).toBe(2);
    expect(result.success).toBe(true);
    expect(result.durationMs).toBeGreaterThanOrEqual(0);
  });

  it('flush returns zero result for empty queue', () => {
    const result = sync.flush('shard-999');
    expect(result.entitiesSynced).toBe(0);
    expect(result.durationMs).toBe(0);
    expect(result.success).toBe(true);
  });

  it('syncAll flushes all queued shards', () => {
    sync.queueForShard('shard-1', {
      shardId: 'shard-1', entityType: 'player', entityId: 'p1',
      snapshot: {}, timestamp: Date.now(),
    });
    sync.queueForShard('shard-2', {
      shardId: 'shard-2', entityType: 'npc', entityId: 'npc1',
      snapshot: {}, timestamp: Date.now(),
    });

    const results = sync.syncAll();
    expect(results).toHaveLength(2);
    for (const r of results) {
      expect(r.success).toBe(true);
    }
  });

  it('clearQueue removes events for a shard', () => {
    sync.queueForShard('shard-1', {
      shardId: 'shard-1', entityType: 'player', entityId: 'p1',
      snapshot: {}, timestamp: Date.now(),
    });
    sync.clearQueue('shard-1');
    const result = sync.flush('shard-1');
    expect(result.entitiesSynced).toBe(0);
  });

  it('SyncEvent has required fields', () => {
    const event: SyncEvent = {
      shardId: 'shard-1',
      entityType: 'player',
      entityId: 'p1',
      snapshot: { x: 10, y: 20 },
      timestamp: Date.now(),
    };
    expect(event.entityType).toBe('player');
  });

  it('SyncResult has all required fields', () => {
    const result: SyncResult = {
      shardId: 'shard-1',
      entitiesSynced: 1,
      durationMs: 5,
      success: true,
    };
    expect(result.success).toBe(true);
  });
});
