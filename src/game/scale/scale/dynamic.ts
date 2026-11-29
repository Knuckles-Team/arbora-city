// spec: GAME-SCALE-ARCHITECTURE-R011
// Dynamic scaling — adds or removes meshed servers during gameplay.

import type { ServerId, ShardId, ServerNode } from './types.js';
import type { Mesh } from './mesh.js';
import { MeshFailover } from './failover';

export interface ScaleEvent {
  event: 'SCALE_UP' | 'SCALE_DOWN';
  serverId: ServerId;
  shardId: ShardId;
  timestamp: number;
}

/** Dynamically scales the mesh by adding or removing servers during gameplay. */
export class DynamicScaler {
  private scaleLog: ScaleEvent[] = [];

  private mesh: Mesh;
  private failover: MeshFailover;

  constructor(mesh: Mesh, failover: MeshFailover) {
    this.mesh = mesh;
    this.failover = failover;
  }

  /** Add a new server node to scale up. */
  scaleUp(
    serverId: ServerId,
    shardId: ShardId,
    address: string,
    capacity: number,
  ): ServerNode | null {
    if (this.failover.isFailed(serverId)) return null;
    const node = this.mesh.addNode(serverId, shardId, address, capacity);
    this.scaleLog.push({ event: 'SCALE_UP', serverId, shardId, timestamp: Date.now() });
    return node;
  }

  /** Remove a server node to scale down. */
  scaleDown(serverId: ServerId): void {
    if (this.failover.isFailed(serverId)) return;
    this.mesh.removeNode(serverId, 'scale_down');
    this.scaleLog.push({
      event: 'SCALE_DOWN',
      serverId,
      shardId: this.mesh.getNode(serverId)?.shardId ?? '',
      timestamp: Date.now(),
    });
  }

  /** Check if a server is still in the mesh. */
  isServerActive(serverId: ServerId): boolean {
    return this.mesh.getNode(serverId) !== undefined && !this.failover.isFailed(serverId);
  }

  /** Get the scale event log. */
  getScaleLog(): ScaleEvent[] {
    return [...this.scaleLog];
  }

  /** Count scale events. */
  scaleEventCount(): number {
    return this.scaleLog.length;
  }
}
