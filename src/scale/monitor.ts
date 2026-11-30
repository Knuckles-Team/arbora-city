// <SPEC-ID>-R009
// spec: GAME-SCALE-ARCHITECTURE-R009
// Mesh monitoring — monitors the health of all meshed servers.

import type { ServerId, ShardId, ServerHealth } from '../types.ts';

export interface HealthCheck {
  serverId: ServerId;
  shardId: ShardId;
  healthy: boolean;
  responseTimeMs: number;
  lastCheckedAt: number;
}

/** Monitors the health of all meshed servers. */
export class MeshMonitor {
  private health: Map<ServerId, HealthCheck> = new Map();
  private joinLog: string[] = [];

  /** Record a node joining the mesh. */
  recordNodeJoin(serverId: ServerId, shardId: ShardId): void {
    this.joinLog.push(`JOIN ${serverId} at ${Date.now()}`);
  }

  /** Record a node leaving the mesh. */
  recordNodeLeave(serverId: ServerId, reason: string): void {
    this.joinLog.push(`LEAVE ${serverId} (${reason}) at ${Date.now()}`);
  }

  /** Check the health of a server node. */
  checkHealth(
    serverId: ServerId,
    shardId: ShardId,
    responseTimeMs: number,
    thresholdMs: number,
  ): HealthCheck {
    const healthy = responseTimeMs < thresholdMs;
    const check: HealthCheck = {
      serverId,
      shardId,
      healthy,
      responseTimeMs,
      lastCheckedAt: Date.now(),
    };
    this.health.set(serverId, check);
    return check;
  }

  /** Get the latest health check for a server. */
  getHealth(serverId: ServerId): HealthCheck | undefined {
    return this.health.get(serverId);
  }

  /** Get health for all servers. */
  getAllHealth(): HealthCheck[] {
    return Array.from(this.health.values());
  }

  /** Get all server health summary. */
  getHealthSummary(): ServerHealth[] {
    const result: ServerHealth[] = [];
    for (const check of this.health.values()) {
      result.push({
        serverId: check.serverId,
        shardId: check.shardId,
        status: check.healthy ? 'HEALTHY' : 'DEGRADED',
        cpuPercent: 0,
        memoryPercent: 0,
        playerCount: 0,
        uptimeSeconds: 0,
        lastCheckedAt: check.lastCheckedAt,
      });
    }
    return result;
  }

  /** Get the health status for all servers. */
  getAllStatuses(): 'HEALTHY' | 'DEGRADED' | 'CRITICAL' | 'DOWN'[] {
    if (this.health.size === 0) return [];
    const statuses: ('HEALTHY' | 'DEGRADED' | 'CRITICAL' | 'DOWN')[] = [];
    for (const check of this.health.values()) {
      statuses.push(check.healthy ? 'HEALTHY' : 'DEGRADED');
    }
    return statuses;
  }

  /** Get the join/leave log. */
  getLog(): string[] {
    return [...this.joinLog];
  }
}
