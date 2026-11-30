// spec: GAME-SCALE
import { describe, it, expect } from 'vitest';
import { ScaleEvent } from '../../src/scale/dynamic';

describe('GAME-SCALE — ScaleEvent type', () => {
  it('should have event, serverId, shardId, and timestamp', () => {
    const event: ScaleEvent = {
      event: 'SCALE_UP',
      serverId: 'server-1',
      shardId: 'shard-1',
      timestamp: 1_000_000,
    };
    expect(event.event).toBe('SCALE_UP');
    expect(event.serverId).toBe('server-1');
    expect(event.shardId).toBe('shard-1');
    expect(event.timestamp).toBe(1_000_000);
  });

  it('should support SCALE_DOWN event', () => {
    const event: ScaleEvent = {
      event: 'SCALE_DOWN',
      serverId: 'server-2',
      shardId: 'shard-2',
      timestamp: 2_000_000,
    };
    expect(event.event).toBe('SCALE_DOWN');
  });
});
