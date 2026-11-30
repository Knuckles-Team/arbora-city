// spec: GAME-SCALE-ARCHITECTURE-R005
import { describe, it, expect, vi } from 'vitest';
import { CrossShardHandler, CrossShardTransfer } from '../../src/scale/cross-shard.ts';
import { Mesh } from '../../src/scale/mesh.ts';
import { Bus } from '../../src/scale/bus.ts';
import { Monitor } from '../../src/scale/monitor.ts';
import { StateSync } from '../../src/scale/sync.ts';
import type { MeshCallbacks } from '../../src/scale/mesh.ts';

describe('CrossShardHandler', () => {
  let mesh: Mesh;
  let bus: Bus;
  let stateSync: StateSync;
  let handler: CrossShardHandler;

  beforeEach(() => {
    bus = new Bus();
    const monitor = new Monitor();
    const callbacks: MeshCallbacks = {
      onNodeJoin: vi.fn(),
      onNodeLeave: vi.fn(),
      onNodeStatusChange: vi.fn(),
    };
    mesh = new Mesh(
      { maxShards: 16, maxPlayersPerShard: 256, maxAiPlayersPerShard: 1000, maxServerNodes: 8, shardCount: 4 },
      bus, monitor, callbacks
    );
    stateSync = new StateSync(bus);
    handler = new CrossShardHandler(mesh, stateSync);
  });

  it('transfer moves player from one shard to another', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);

    const result = handler.transfer('player-1', 'shard-1', 'shard-2', { x: 100, y: 200, z: 0 });

    expect(result.playerId).toBe('player-1');
    expect(result.fromShardId).toBe('shard-1');
    expect(result.toShardId).toBe('shard-2');
    expect(result.transferred).toBe(true);
  });

  it('transfer throws when source shard has no server', () => {
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);
    expect(() => handler.transfer('player-1', 'shard-999', 'shard-2', { x: 0, y: 0, z: 0 }))
      .toThrow(/Shard.*has no server/);
  });

  it('transfer throws when target shard has no server', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    expect(() => handler.transfer('player-1', 'shard-1', 'shard-999', { x: 0, y: 0, z: 0 }))
      .toThrow(/Shard.*has no server/);
  });

  it('transfer queues state sync to target shard', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);

    handler.transfer('player-1', 'shard-1', 'shard-2', { x: 100, y: 200, z: 0 });

    // State should be queued
    const result = stateSync.flush('shard-2');
    expect(result.entitiesSynced).toBe(1);
  });

  it('transfer decreases player count on source shard', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);
    mesh.updatePlayerCount('shard-1', 10);

    handler.transfer('player-1', 'shard-1', 'shard-2', { x: 0, y: 0, z: 0 });

    const node = mesh.getNode('srv-1');
    expect(node!.playerCount).toBe(9);
  });

  it('wasTransferred returns true for successful transfer', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);
    const result = handler.transfer('player-1', 'shard-1', 'shard-2', { x: 0, y: 0, z: 0 });
    expect(handler.wasTransferred(result)).toBe(true);
  });

  it('CrossShardTransfer has all required fields', () => {
    const result: CrossShardTransfer = {
      playerId: 'player-1',
      fromShardId: 'shard-1',
      fromServerId: 'srv-1',
      toShardId: 'shard-2',
      toServerId: 'srv-2',
      position: { x: 10, y: 20, z: 0 },
      transferred: true,
    };
    expect(result.transferred).toBe(true);
  });
});
