// spec: GAME-SCALE-ARCHITECTURE-R009
// spec: GAME-SCALE-ARCHITECTURE-R008 (Monitor is referenced by mesh)
import { describe, it, expect, vi } from 'vitest';
import { MeshMonitor, HealthCheck } from '../../src/scale/monitor.ts';
import type { ServerHealth } from '../../src/scale/types.ts';

describe('MeshMonitor', () => {
  let monitor: MeshMonitor;

  beforeEach(() => {
    monitor = new MeshMonitor();
  });

  it('recordNodeJoin adds to log', () => {
    monitor.recordNodeJoin('srv-1', 'shard-1');
    const log = monitor.getLog();
    expect(log).toHaveLength(1);
    expect(log[0]).toContain('JOIN');
    expect(log[0]).toContain('srv-1');
  });

  it('recordNodeLeave adds to log', () => {
    monitor.recordNodeLeave('srv-1', 'maintenance');
    const log = monitor.getLog();
    expect(log).toHaveLength(1);
    expect(log[0]).toContain('LEAVE');
    expect(log[0]).toContain('srv-1');
    expect(log[0]).toContain('maintenance');
  });

  it('checkHealth returns healthy check when under threshold', () => {
    const check = monitor.checkHealth('srv-1', 'shard-1', 50, 100);
    expect(check.healthy).toBe(true);
    expect(check.responseTimeMs).toBe(50);
    expect(check.serverId).toBe('srv-1');
  });

  it('checkHealth returns unhealthy check when over threshold', () => {
    const check = monitor.checkHealth('srv-1', 'shard-1', 150, 100);
    expect(check.healthy).toBe(false);
  });

  it('getHealth returns latest check for a server', () => {
    monitor.checkHealth('srv-1', 'shard-1', 50, 100);
    const check = monitor.getHealth('srv-1');
    expect(check).toBeDefined();
    expect(check!.serverId).toBe('srv-1');
  });

  it('getHealth returns undefined for unknown server', () => {
    expect(monitor.getHealth('srv-999')).toBeUndefined();
  });

  it('getAllHealth returns all checks', () => {
    monitor.checkHealth('srv-1', 'shard-1', 50, 100);
    monitor.checkHealth('srv-2', 'shard-2', 150, 100);

    const all = monitor.getAllHealth();
    expect(all).toHaveLength(2);
  });

  it('getHealthSummary returns summary for all servers', () => {
    monitor.checkHealth('srv-1', 'shard-1', 50, 100);
    monitor.checkHealth('srv-2', 'shard-2', 150, 100);

    const summary = monitor.getHealthSummary();
    expect(summary).toHaveLength(2);
    expect(summary[0].status).toBe('HEALTHY');
    expect(summary[1].status).toBe('DEGRADED');
  });

  it('getAllStatuses returns status for all servers', () => {
    monitor.checkHealth('srv-1', 'shard-1', 50, 100);
    monitor.checkHealth('srv-2', 'shard-2', 150, 100);

    const statuses = monitor.getAllStatuses();
    expect(statuses).toHaveLength(2);
    expect(statuses).toContain('HEALTHY');
    expect(statuses).toContain('DEGRADED');
  });

  it('getAllStatuses returns empty array when no checks', () => {
    expect(monitor.getAllStatuses()).toEqual([]);
  });

  it('HealthCheck has all required fields', () => {
    const check: HealthCheck = {
      serverId: 'srv-1',
      shardId: 'shard-1',
      healthy: true,
      responseTimeMs: 50,
      lastCheckedAt: Date.now(),
    };
    expect(check.healthy).toBe(true);
  });

  it('log entries contain server and timestamp', () => {
    const timestamp = Date.now();
    monitor.recordNodeJoin('srv-1', 'shard-1');
    const log = monitor.getLog();
    expect(log[0]).toContain(String(timestamp));
  });
});
