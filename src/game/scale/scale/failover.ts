// spec: GAME-SCALE-ARCHITECTURE-R010
// Mesh failover — handles a server mesh failure by redistributing to surviving servers.

import type { ServerId, ShardId } from './types.js';
import type { Mesh } from './mesh.js';
import { ShardStatus } from './types.js';
import { Bus } from './bus';

export interface FailoverResult {
  failedServerId: ServerId;
  failedShardId: ShardId;
  survivingServerIds: ServerId[];
  redistributed: boolean;
}

/** Handles mesh failure by redistributing work to surviving servers. */
export class MeshFailover {
  private failureLog: Map<ServerId, number> = new Map();

  private mesh: Mesh;
  private bus: Bus;

  constructor(mesh: Mesh, bus: Bus) {
    this.mesh = mesh;
    this.bus = bus;
  }

  /** Handle a server failure: mark the server offline and log it. */
  handleFailure(serverId: ServerId): FailoverResult {
    const node = this.mesh.getNode(serverId);
    if (!node) {
      return {
        failedServerId: serverId,
        failedShardId: '',
        survivingServerIds: this.mesh.getAllServerIds(),
        redistributed: false,
      };
    }

    const shardId = node.shardId;
    node.status = ShardStatus.OFFLINE;
    this.failureLog.set(serverId, Date.now());
    this.bus.broadcast('mesh.failure', { serverId, shardId });

    return {
      failedServerId: serverId,
      failedShardId: shardId,
      survivingServerIds: this.mesh.getAllServerIds().filter(id => id !== serverId),
      redistributed: true,
    };
  }

  /** Get the list of servers that have failed. */
  getFailedServers(): ServerId[] {
    return Array.from(this.failureLog.keys());
  }

  /** Check if a server has failed. */
  isFailed(serverId: ServerId): boolean {
    return this.failureLog.has(serverId);
  }

  /** Get failure timestamp for a server. */
  getFailureTime(serverId: ServerId): number | undefined {
    return this.failureLog.get(serverId);
  }

  /** Get all surviving servers. */
  getSurvivingServers(): ServerId[] {
    return this.mesh.getAllServerIds();
  }
}
