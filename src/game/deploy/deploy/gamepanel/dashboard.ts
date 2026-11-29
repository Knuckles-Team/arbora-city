// GAME-DEPLOY-PANEL-R001 — Server dashboard

export interface PanelServerInfo {
  serverId: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  playerCount: number;
  maxPlayers: number;
  cpuUsage: number;
  memoryUsage: number;
  uptime: number;
  lastSeen: number;
}

export interface PanelMetrics {
  cpuHistory: number[];
  memoryHistory: number[];
  playerHistory: number[];
  netHistory: number[];
  periodMs: number;
}

/** Server dashboard — lists all deployed servers with metrics */
export class PanelDashboard {
  private servers = new Map<string, PanelServerInfo>();
  private metrics = new Map<string, PanelMetrics>();

  /** Add/update a server on the dashboard */
  updateServer(server: PanelServerInfo): void {
    this.servers.set(server.serverId, server);
  }

  /** Remove a server */
  removeServer(serverId: string): void {
    this.servers.delete(serverId);
  }

  /** Get all servers */
  getServers(): PanelServerInfo[] {
    return Array.from(this.servers.values());
  }

  /** Get a single server */
  getServer(serverId: string): PanelServerInfo | undefined {
    return this.servers.get(serverId);
  }

  /** Set metrics history */
  setMetrics(serverId: string, metrics: Omit<PanelMetrics, 'periodMs'>): void {
    this.metrics.set(serverId, { ...metrics, periodMs: 60000 });
  }

  /** Get metrics */
  getMetrics(serverId: string): PanelMetrics | undefined {
    return this.metrics.get(serverId);
  }

  get count(): number { return this.servers.size; }
}
