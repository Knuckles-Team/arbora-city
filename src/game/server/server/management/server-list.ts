// GAME-SERVER-MANAGEMENT-R002 — Server list display

export interface ServerSummary {
  serverId: string;
  name: string;
  status: 'online' | 'offline' | 'degraded' | 'maintenance';
  playerCount: number;
  maxPlayers: number;
  cpuUsage: number;
  memoryUsage: number;
  uptime: number;
  lastSeen: number;
  region: string;
}

export interface ManagementConfig {
  /** Maximum servers per admin */
  maxServersPerAdmin: number;
  /** Refresh interval for server list (ms) */
  listRefreshIntervalMs: number;
  /** Auto-cleanup stale servers (ms) */
  staleTimeoutMs: number;
}

export const DEFAULT_MANAGEMENT_CONFIG: ManagementConfig = {
  maxServersPerAdmin: 100,
  listRefreshIntervalMs: 5000,
  staleTimeoutMs: 300000,
};

export class ServerManagementManager {
  private servers = new Map<string, ServerSummary>();
  private readonly config: ManagementConfig;

  constructor(config?: Partial<ManagementConfig>) {
    this.config = { ...DEFAULT_MANAGEMENT_CONFIG, ...config };
  }

  /** Register a managed server */
  registerServer(server: ServerSummary): void {
    this.servers.set(server.serverId, server);
  }

  /** Remove a managed server */
  unregisterServer(serverId: string): boolean {
    return this.servers.delete(serverId);
  }

  /** Get all servers, optionally filtered by status */
  list(status?: ServerSummary['status']): ServerSummary[] {
    if (!status) return Array.from(this.servers.values());
    return Array.from(this.servers.values()).filter((s) => s.status === status);
  }

  /** Get a single server */
  get(serverId: string): ServerSummary | undefined {
    return this.servers.get(serverId);
  }

  /** Update a server's status */
  updateStatus(serverId: string, status: ServerSummary['status']): boolean {
    const server = this.servers.get(serverId);
    if (!server) return false;
    server.status = status;
    return true;
  }

  /** Update server health metrics */
  updateHealth(serverId: string, cpu: number, memory: number): boolean {
    const server = this.servers.get(serverId);
    if (!server) return false;
    server.cpuUsage = Math.min(100, cpu);
    server.memoryUsage = Math.min(100, memory);
    // Auto-detect degraded
    if (cpu > 90 || memory > 90) {
      server.status = 'degraded';
    } else if (server.status === 'degraded' && cpu < 70 && memory < 70) {
      server.status = 'online';
    }
    return true;
  }

  /** Clean up stale servers */
  cleanupStaleServers(): number {
    let removed = 0;
    const now = Date.now();
    for (const [_id, server] of this.servers) {
      if (server.status === 'online' && now - server.lastSeen > this.config.staleTimeoutMs) {
        server.status = 'offline';
        removed++;
      }
    }
    return removed;
  }

  /** Get server count */
  get count(): number {
    return this.servers.size;
  }
}
