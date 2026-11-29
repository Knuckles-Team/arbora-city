// GAME-SERVER-BROWSING-R004 — Server sorting

import type { ServerInfo } from './browser.js';

export type SortField = 'playerCount' | 'ping' | 'name' | 'rating' | 'uptime' | 'lastSeen';
export type SortDirection = 'asc' | 'desc';

export interface SortOptions {
  field: SortField;
  direction?: SortDirection;
}

/** Default sort options */
export const DEFAULT_SORT: SortOptions = {
  field: 'playerCount',
  direction: 'desc',
};

/** Server sorter — sorts server lists by various criteria */
export class ServerSorter {
  /** Sort a server list by field and direction */
  static apply(servers: ServerInfo[], options: SortOptions): ServerInfo[] {
    const { field, direction = 'desc' } = options;
    const factor = direction === 'desc' ? -1 : 1;

    return [...servers].sort((a, b) => {
      switch (field) {
        case 'playerCount':
          return (a.playerCount - b.playerCount) * factor;
        case 'ping':
          return (a.ping - b.ping) * factor;
        case 'name':
          return a.name.localeCompare(b.name) * factor;
        case 'rating':
          return (a.rating - b.rating) * factor;
        case 'uptime':
          return (a.uptime - b.uptime) * factor;
        case 'lastSeen':
          return (a.lastSeen - b.lastSeen) * factor;
        default:
          return 0;
      }
    });
  }

  /** Sort by player capacity ratio (current/max) */
  static sortByCapacity(servers: ServerInfo[], direction: SortDirection = 'desc'): ServerInfo[] {
    const factor = direction === 'desc' ? 1 : -1;
    return [...servers].sort((a, b) => {
      const ratioA = a.maxPlayers > 0 ? a.playerCount / a.maxPlayers : 0;
      const ratioB = b.maxPlayers > 0 ? b.playerCount / b.maxPlayers : 0;
      return (ratioA - ratioB) * factor;
    });
  }

  /** Sort by combined score (weighted metrics) */
  static sortByScore(servers: ServerInfo[]): ServerInfo[] {
    return [...servers].sort((a, b) => {
      const scoreA = this.scoreServer(a);
      const scoreB = this.scoreServer(b);
      return scoreB - scoreA;
    });
  }

  /** Calculate a composite score for a server */
  static scoreServer(server: ServerInfo): number {
    // Weight: 40% player ratio, 30% rating, 20% rating count, 10% uptime
    const capacityRatio = server.maxPlayers > 0 ? server.playerCount / server.maxPlayers : 0;
    const ratingScore = server.rating * 20; // normalize to 100
    const popularityScore = Math.min(server.ratingCount, 100);
    const uptimeScore = Math.min(server.uptime / 3600, 100); // cap at 100

    return capacityRatio * 40 + ratingScore * 0.3 + popularityScore * 0.2 + uptimeScore * 0.1;
  }

  /** Cycle sort direction for a field */
  static toggleDirection(current: SortOptions): SortOptions {
    return {
      ...current,
      direction: current.direction === 'desc' ? 'asc' : 'desc',
    };
  }
}
