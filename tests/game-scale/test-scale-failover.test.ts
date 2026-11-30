// spec: GAME-SCALE-ARCHITECTURE-R010
import { describe, it, expect, vi } from 'vitest';
import { MeshFailover, FailoverResult } from '../../src/scale/failover.ts';
import { Mesh } from '../../src/scale/mesh.ts';
import { Bus } from '../../src/scale/bus.ts';
import { Monitor } from '../../src/scale/monitor.ts';
import type { MeshCallbacks } from '../../src/scale/mesh.ts';

describe('MeshFailover', () => {
  let mesh: Mesh;
  let bus: Bus;
  let failover: MeshFailover;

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
    failover = new MeshFailover(mesh, bus);
  });

  it('handleFailure marks server as OFFLINE', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);

    const result = failover.handleFailure('srv-1');
    expect(result.failedServerId).toBe('srv-1');
    expect(result.failedShardId).toBe('shard-1');
    expect(result.redistributed).toBe(true);
    expect(mesh.getNode('srv-1')!.status).toBe('OFFLINE' as never);
  });

  it('handleFailure returns non-redistributed for missing server', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);

    const result = failover.handleFailure('srv-999');
    expect(result.failedServerId).toBe('srv-999');
    expect(result.redistributed).toBe(false);
  });

  it('handleFailure broadcasts failure message', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    const handler = vi.fn();
    bus.subscribe('mesh.failure', handler, 'srv-2');

    failover.handleFailure('srv-1');

    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('getFailedServers returns failed server IDs', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);

    failover.handleFailure('srv-1');
    failover.handleFailure('srv-2');

    const failed = failover.getFailedServers();
    expect(failed).toContain('srv-1');
    expect(failed).toContain('srv-2');
  });

  it('isFailed returns true for failed servers', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    failover.handleFailure('srv-1');

    expect(failover.isFailed('srv-1')).toBe(true);
    expect(failover.isFailed('srv-2')).toBe(false);
  });

  it('getFailureTime returns the failure timestamp', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    const before = Date.now();
    failover.handleFailure('srv-1');
    const after = Date.now();

    const time = failover.getFailureTime('srv-1');
    expect(time).toBeDefined();
    expect(time!).toBeGreaterThanOrEqual(before);
    expect(time!).toBeLessThanOrEqual(after);
  });

  it('getFailureTime returns undefined for non-failed server', () => {
    expect(failover.getFailureTime('srv-999')).toBeUndefined();
  });

  it('getSurvivingServers returns all servers in mesh', () => {
    mesh.addNode('srv-1', 'shard-1', '192.168.1.1:8080', 100);
    mesh.addNode('srv-2', 'shard-2', '192.168.1.2:8080', 100);

    const surviving = failover.getSurvivingServers();
    expect(surviving).toContain('srv-1');
    expect(surviving).toContain('srv-2');
  });

  it('FailoverResult has all required fields', () => {
    const result: FailoverResult = {
      failedServerId: 'srv-1',
      failedShardId: 'shard-1',
      survivingServerIds: ['srv-2'],
      redistributed: true,
    };
    expect(result.redistributed).toBe(true);
  });
});
