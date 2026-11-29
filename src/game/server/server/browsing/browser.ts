// GAME-SERVER-BROWSING-R001 — Server browser listing

export interface ServerInfo {
  /** Unique server identifier */
  serverId: string;
  /** Display name of the server */
  name: string;
  /** Server description */
  description: string;
  /** Current player count */
  playerCount: number;
  /** Maximum capacity */
  maxPlayers: number;
  /** Average network latency in ms */
  ping: number;
  /** Game mode */
  gameMode: string;
  /** Map name */
  mapName: string;
  /** Current rating (0-5) */
  rating: number;
  /** Number of ratings received */
  ratingCount: number;
  /** Server tags */
  tags: string[];
  /** Whether the server is password-protected */
  passworded: boolean;
  /** Whether the server is currently running */
  running: boolean;
  /** Region identifier */
  region: string;
  /** Platform */
  platform: string;
  /** Last seen timestamp (ms since epoch) */
  lastSeen: number;
  /** Uptime in seconds */
  uptime: number;
  /** Version string */
  version: string;
}

export interface ServerBrowserResult {
  /** The list of servers matching the criteria */
  servers: ServerInfo[];
  /** Total count (before pagination) */
  totalCount: number;
  /** Current page number (1-based) */
  page: number;
  /** Items per page */
  pageSize: number;
}

/** Server browser — lists and manages available servers */
export class ServerBrowser {
  private readonly servers = new Map<string, ServerInfo>();

  /** Register a server in the browser */
  register(server: ServerInfo): void {
    this.servers.set(server.serverId, server);
  }

  /** Remove a server from the browser */
  unregister(serverId: string): boolean {
    return this.servers.delete(serverId);
  }

  /** Get a specific server by ID */
  getById(serverId: string): ServerInfo | undefined {
    return this.servers.get(serverId);
  }

  /** Browse all servers, optionally paginated */
  browse(options: {
    page?: number;
    pageSize?: number;
    runningOnly?: boolean;
  } = {}): ServerBrowserResult {
    const page = options.page ?? 1;
    const pageSize = options.pageSize ?? 50;
    const filtered = this.getRunningServers(options.runningOnly);

    const totalCount = filtered.length;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const servers = filtered.slice(start, end);

    return { servers, totalCount, page, pageSize };
  }

  /** Get the total number of registered servers */
  get count(): number {
    return this.servers.size;
  }

  /** Get all servers */
  getAll(): ServerInfo[] {
    return Array.from(this.servers.values());
  }

  /** Refresh servers from a discovery source */
  refresh(servers: ServerInfo[]): void {
    for (const server of servers) {
      this.servers.set(server.serverId, server);
    }
  }

  /** Stale-check: remove servers not seen recently */
  staleCheck(maxAgeMs: number = 60_000): number {
    let removed = 0;
    const now = Date.now();
    for (const [id, server] of this.servers) {
      if (now - server.lastSeen > maxAgeMs) {
        this.servers.delete(id);
        removed++;
      }
    }
    return removed;
  }

  private getRunningServers(runningOnly?: boolean): ServerInfo[] {
    if (runningOnly) {
      return Array.from(this.servers.values()).filter((s) => s.running);
    }
    return Array.from(this.servers.values());
  }
}
