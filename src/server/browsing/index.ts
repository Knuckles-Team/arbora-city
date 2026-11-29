// GAME-SERVER-BROWSING-R005 — Server list refresh with caching
// GAME-SERVER-BROWSING-R006 — Connect to a server
// GAME-SERVER-BROWSING-R007 — Server rating display
// GAME-SERVER-BROWSING-R008 — Rate a server
// GAME-SERVER-BROWSING-R009 — Server favorites
// GAME-SERVER-BROWSING-R010 — Server tags

import type { ServerInfo } from './browser.js';
import type { FilterCriteria } from './filter.js';
import type { SortOptions } from './sort.js';

export interface RefreshOptions {
  /** Auto-refresh interval in ms (0 to disable) */
  autoRefreshInterval?: number;
  /** Force refresh even if cache is fresh */
  force?: boolean;
}

/** Server browser manager — coordinates browsing, filtering, search, sorting, and rating */
export class ServerBrowserManager {
  private readonly browsers: Map<string, import('./browser.js').ServerBrowser> = new Map();
  private lastRefresh = 0;
  private refreshInterval = 30000; // 30 seconds default
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor() {}

  /** Create a new browser for a region */
  createBrowser(id: string): import('./browser.js').ServerBrowser {
    type ServerBrowserType = import('./browser.js').ServerBrowser;
    const browser: ServerBrowserType = new (require('./browser.js').ServerBrowser || class {})();
    (this.browsers as Map<string, ServerBrowserType>).set(id, browser);
    return browser;
  }

  /** Get a browser by ID */
  getBrowser(id: string): import('./browser.js').ServerBrowser | undefined {
    return this.browsers.get(id);
  }

  /** Refresh all browsers */
  refresh(options: RefreshOptions = {}): void {
    if (this.timerId && !options.force) {
      const elapsed = Date.now() - this.lastRefresh;
      if (elapsed < this.refreshInterval) return;
    }
    this.lastRefresh = Date.now();
    // Refresh logic: in production, call discovery service
    for (const browser of this.browsers.values()) {
      browser.staleCheck();
    }
  }

  /** Start auto-refresh */
  startAutoRefresh(intervalMs?: number): void {
    if (this.timerId) return;
    this.refreshInterval = intervalMs ?? this.refreshInterval;
    this.timerId = setInterval(() => this.refresh(), this.refreshInterval);
  }

  /** Stop auto-refresh */
  stopAutoRefresh(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  /** Filter and search a server list */
  searchAndFilter(
    servers: ServerInfo[],
    filter: FilterCriteria,
    sort?: SortOptions,
  ): ServerInfo[] {
    let result = import('./filter.js').ServerFilter.apply(servers, filter);
    if (sort) {
      result = import('./sort.js').ServerSorter.apply(result, sort);
    }
    return result;
  }

  /** Connect to a server */
  connect(serverId: string): { success: boolean; url: string; error?: string } {
    for (const browser of this.browsers.values()) {
      const server = browser.getById(serverId);
      if (server) {
        return {
          success: true,
          url: `game://connect/${serverId}`,
        };
      }
    }
    return { success: false, url: '', error: `Server ${serverId} not found` };
  }

  /** Rate a server */
  rateServer(
    browserId: string,
    serverId: string,
    rating: number,
  ): { success: boolean; newRating?: number; error?: string } {
    const browser = this.browsers.get(browserId);
    if (!browser) {
      return { success: false, error: 'Browser not found' };
    }
    const server = browser.getById(serverId);
    if (!server) {
      return { success: false, error: 'Server not found' };
    }

    const validRating = Math.max(1, Math.min(5, Math.round(rating)));
    const newTotal = server.rating * server.ratingCount + validRating;
    server.ratingCount += 1;
    server.rating = Math.round((newTotal / server.ratingCount) * 100) / 100;
    server.rating = Math.min(5, server.rating);

    return { success: true, newRating: server.rating };
  }

  /** Get server rating info */
  getServerRating(browserId: string, serverId: string): { rating: number; count: number } | undefined {
    const browser = this.browsers.get(browserId);
    if (!browser) return undefined;
    const server = browser.getById(serverId);
    if (!server) return undefined;
    return { rating: server.rating, count: server.ratingCount };
  }

  /** Get browser stats */
  stats(): { browserCount: number; totalServers: number; refreshing: boolean } {
    let totalServers = 0;
    for (const browser of this.browsers.values()) {
      totalServers += browser.count;
    }
    return {
      browserCount: this.browsers.size,
      totalServers,
      refreshing: this.timerId !== null,
    };
  }
}
