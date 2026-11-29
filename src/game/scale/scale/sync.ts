// spec: GAME-SCALE-ARCHITECTURE-R004
// State sync — synchronizes game state between meshed server shards.

import type { ServerId, ShardId } from './types.js';
import type { Bus } from './bus.js';

export interface SyncEvent {
  shardId: ShardId;
  entityType: string;
  entityId: string;
  snapshot: Record<string, unknown>;
  timestamp: number;
}

export interface SyncResult {
  shardId: ShardId;
  entitiesSynced: number;
  durationMs: number;
  success: boolean;
}

/** Syncs game state between shards via the message bus. */
export class StateSync {
  private pending = new Map<ShardId, SyncEvent[]>();

  private bus: Bus;

  constructor(bus: Bus) {
    this.bus = bus;
  }

  /** Broadcast a state update to a shard. */
  broadcastState(
    fromShard: ShardId,
    fromServer: ServerId,
    event: SyncEvent,
  ): void {
    this.bus.publish('state.sync', event, fromShard, fromServer);
  }

  /** Queue a sync event for a target shard. */
  queueForShard(shardId: ShardId, event: SyncEvent): void {
    if (!this.pending.has(shardId)) {
      this.pending.set(shardId, []);
    }
    this.pending.get(shardId)!.push(event);
  }

  /** Flush all queued sync events for a shard. */
  flush(shardId: ShardId): SyncResult {
    const events = this.pending.get(shardId);
    if (!events || events.length === 0) {
      return { shardId, entitiesSynced: 0, durationMs: 0, success: true };
    }
    const start = Date.now();
    for (const event of events) {
      this.bus.publish('state.sync', event, shardId, '');
    }
    const duration = Date.now() - start;
    this.pending.delete(shardId);
    return {
      shardId,
      entitiesSynced: events.length,
      durationMs: duration,
      success: true,
    };
  }

  /** Sync state across all shards. */
  syncAll(): SyncResult[] {
    const results: SyncResult[] = [];
    for (const shardId of this.pending.keys()) {
      results.push(this.flush(shardId));
    }
    return results;
  }

  /** Clear queued events for a shard. */
  clearQueue(shardId: ShardId): void {
    this.pending.delete(shardId);
  }
}
