// <SPEC-ID>-R001
// <SPEC-ID>-R012
// spec: GAME-SCALE-ARCHITECTURE-R001
// spec: GAME-SCALE-ARCHITECTURE-R012
// Server mesh — core infrastructure for multi-shard game instances.

import type { ServerId, ServerNode, ShardId, MeshConfig } from '../types.ts';
import { ShardStatus } from './types.ts';
import { Bus } from './bus.ts';
import { MeshMonitor } from './monitor.ts';

export interface MeshCallbacks {
  onNodeJoin: (serverId: ServerId, shardId: ShardId) => void;
  onNodeLeave: (serverId: ServerId, reason: string) => void;
  onNodeStatusChange: (serverId: ServerId, status: ShardStatus) => void;
}

/** Server mesh manages the collection of physical servers and shards. */
export class Mesh {
  private nodes = new Map<ServerId, ServerNode>();
  private shardToServer = new Map<ShardId, ServerId>();
  private serverToShard = new Map<ServerId, ShardId>();
  private callbacks: MeshCallbacks;
  private bus: Bus;
  private monitor: MeshMonitor;

  constructor(config: MeshConfig, bus: Bus, monitor: MeshMonitor, callbacks: MeshCallbacks) {
    this.callbacks = callbacks;
    this.bus = bus;
    this.monitor = monitor;
    this.config = config;
  }

  private config: MeshConfig;

  /** Add a physical server node to the mesh. */
  addNode(serverId: ServerId, shardId: ShardId, address: string, capacity: number): ServerNode {
    if (this.nodes.size >= this.config.maxServerNodes) {
      throw new Error('Mesh at maximum server capacity');
    }
    if (this.shardToServer.has(shardId)) {
      throw new Error(`Shard ${shardId} already assigned`);
    }
    const node: ServerNode = {
      id: serverId,
      shardId,
      status: ShardStatus.ACTIVE,
      address,
      capacity,
      playerCount: 0,
      aiPlayerCount: 0,
      addedAt: Date.now(),
      lastHeartbeat: Date.now(),
    };
    this.nodes.set(serverId, node);
    this.shardToServer.set(shardId, serverId);
    this.serverToShard.set(serverId, shardId);
    this.callbacks.onNodeJoin(serverId, shardId);
    this.monitor.recordNodeJoin(serverId, shardId);
    this.bus.broadcast('mesh.node_join', { serverId, shardId });
    return node;
  }

  /** Remove a physical server node from the mesh. */
  removeNode(serverId: ServerId, reason = 'manual'): void {
    const node = this.nodes.get(serverId);
    if (!node) return;
    const shardId = node.shardId;
    this.nodes.delete(serverId);
    this.shardToServer.delete(shardId);
    this.serverToShard.delete(serverId);
    node.status = ShardStatus.OFFLINE;
    this.callbacks.onNodeLeave(serverId, reason);
    this.monitor.recordNodeLeave(serverId, reason);
    this.bus.broadcast('mesh.node_leave', { serverId, shardId, reason });
  }

  /** Register a shard to a server. */
  registerShard(shardId: ShardId, serverId: ServerId): void {
    const node = this.nodes.get(serverId);
    if (!node) throw new Error(`Server ${serverId} not in mesh`);
    node.shardId = shardId;
    this.shardToServer.set(shardId, serverId);
    this.serverToShard.set(serverId, shardId);
  }

  /** Get a server node by its ID. */
  getNode(serverId: ServerId): ServerNode | undefined {
    return this.nodes.get(serverId);
  }

  /** Get the server assigned to a shard. */
  getServerForShard(shardId: ShardId): ServerId | undefined {
    return this.shardToServer.get(shardId);
  }

  /** Get the shard assigned to a server. */
  getShardForServer(serverId: ServerId): ShardId | undefined {
    return this.serverToShard.get(serverId);
  }

  /** Get all server nodes. */
  getAllNodes(): ServerNode[] {
    return Array.from(this.nodes.values());
  }

  /** Get all shard IDs in the mesh. */
  getAllShardIds(): ShardId[] {
    return Array.from(this.shardToServer.keys());
  }

  /** Get all server IDs in the mesh. */
  getAllServerIds(): ServerId[] {
    return Array.from(this.nodes.keys());
  }

  /** Count nodes in the mesh. */
  nodeCount(): number {
    return this.nodes.size;
  }

  /** Count shards in the mesh. */
  shardCount(): number {
    return this.shardToServer.size;
  }

  /** Get the active shard list for a given status. */
  getShardsByStatus(status: ShardStatus): ShardId[] {
    return this.getAllNodes()
      .filter(n => n.status === status)
      .map(n => n.shardId);
  }

  /** Update a node's heartbeat timestamp. */
  updateHeartbeat(serverId: ServerId): void {
    const node = this.nodes.get(serverId);
    if (node) {
      node.lastHeartbeat = Date.now();
      this.callbacks.onNodeStatusChange(serverId, node.status);
    }
  }

  /** Set a node's status. */
  setNodeStatus(serverId: ServerId, status: ShardStatus): void {
    const node = this.nodes.get(serverId);
    if (node) {
      node.status = status;
      this.callbacks.onNodeStatusChange(serverId, status);
      this.bus.broadcast('mesh.node_status', { serverId, status });
    }
  }

  /** Update player count on a shard. */
  updatePlayerCount(shardId: ShardId, delta: number): void {
    for (const node of this.nodes.values()) {
      if (node.shardId === shardId) {
        node.playerCount = Math.max(0, node.playerCount + delta);
        break;
      }
    }
  }

  /** Update AI player count on a shard. */
  updateAiPlayerCount(shardId: ShardId, delta: number): void {
    for (const node of this.nodes.values()) {
      if (node.shardId === shardId) {
        node.aiPlayerCount = Math.max(0, node.aiPlayerCount + delta);
        break;
      }
    }
  }
}
