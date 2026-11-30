// spec: GAME-SCALE-ARCHITECTURE-R003
import { describe, it, expect, vi } from 'vitest';
import { PlayerRouter, RoutingResult } from '../../src/scale/route.ts';
import { Mesh } from '../../src/scale/mesh.ts';
import { Bus } from '../../src/scale/bus.ts';
import { Monitor } from '../../src/scale/monitor.ts';
import type { MeshCallbacks } from '../../src/scale/mesh.ts';

describe('PlayerRouter', () => {
  let mesh: Mesh;
  let bus: Bus;
  let router: PlayerRouter;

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
    router = new PlayerRouter(mesh);
  });

  it('findBestShard returns null when mesh is empty', () => {
    const result = router.findBestShard('player-1', 0, 0);
    expect(result).toBeNull();
  });

  it('findBestShard returns a shard when servers exist', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 50);

    const result = router.findBestShard('player-1', 0, 0);
    expect(result).not.toBeNull();
    expect(result!.assignedShardId).toBeDefined();
    expect(result!.assignedServerId).toBeDefined();
    expect(result!.playerId).toBe('player-1');
  });

  it('findBestShard prefers higher capacity shards', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 200);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);
    mesh.addNode('srv-3', 'shard-3', '192.168.1.3:8080', 500);

    const result = router.findBestShard('player-1', 0, 0);
    expect(result!.assignedServerId).toBe('srv-3');
  });

  it('findBestShard returns shardFull when all shards are full', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 10);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 20);
    mesh.updatePlayerCount('shard-1', 10);
    mesh.updatePlayerCount('shard-2', 20);

    const result = router.findBestShard('player-1', 0, 0);
    expect(result!.shardFull).toBe(true);
    expect(result!.assignedServerId).toBe('');
  });

  it('findBestShard skips full shards', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 10);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);
    mesh.updatePlayerCount('shard-1', 10);

    const result = router.findBestShard('player-1', 0, 0);
    expect(result!.assignedServerId).toBe('srv-2');
    expect(result!.shardFull).toBe(false);
  });

  it('routeToShard throws when shard has no server', () => {
    expect(() => router.routeToShard('player-1', 'shard-999')).toThrow(/No server assigned/);
  });

  it('routeToShard throws when server not found in mesh', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    // Manually break the shard-to-server mapping
    mesh.registerShard('shard-1', 'srv-1');
    mesh.removeNode('srv-1');

    expect(() => router.routeToShard('player-1', 'shard-1')).toThrow(/Server.*not found/);
  });

  it('routeToShard returns correct shard and server', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);

    const result = router.routeToShard('player-1', 'shard-1');
    expect(result.assignedShardId).toBe('shard-1');
    expect(result.assignedServerId).toBe('srv-1');
    expect(result.shardFull).toBe(false);
  });

  it('routeToShard returns shardFull when at capacity', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 10);
    mesh.updatePlayerCount('shard-1', 10);

    const result = router.routeToShard('player-1', 'shard-1');
    expect(result.shardFull).toBe(true);
  });

  it('RoutingResult has all required fields', () => {
    const result: RoutingResult = {
      playerId: 'player-1',
      assignedShardId: 'shard-1',
      assignedServerId: 'srv-1',
      shardFull: false,
    };
    expect(result.shardFull).toBe(false);
  });
});
