// GAME-SERVER-BROWSING-R002 — Server filtering

import type { ServerInfo } from './browser.js';

export interface FilterCriteria {
  /** Minimum player count */
  minPlayers?: number;
  /** Maximum player count */
  maxPlayers?: number;
  /** Maximum ping in ms */
  maxPing?: number;
  /** Game mode to filter by */
  gameMode?: string;
  /** Map name to filter by */
  mapName?: string;
  /** Minimum rating (0-5) */
  minRating?: number;
  /** Server tags that must be present */
  tags?: string[];
  /** Exclude servers with these tags */
  excludeTags?: string[];
  /** Minimum rating count */
  minRatingCount?: number;
  /** Filter out password-protected servers */
  excludePassworded?: boolean;
  /** Region filter */
  region?: string;
  /** Platform filter */
  platform?: string;
  /** Minimum uptime in seconds */
  minUptime?: number;
}

/** Server filter — applies criteria to server lists */
export class ServerFilter {
  /** Filter a server list by criteria */
  static apply(servers: ServerInfo[], criteria: FilterCriteria): ServerInfo[] {
    return servers.filter((server) => {
      if (criteria.minPlayers !== undefined && server.playerCount < criteria.minPlayers) return false;
      if (criteria.maxPlayers !== undefined && server.playerCount > criteria.maxPlayers) return false;
      if (criteria.maxPing !== undefined && server.ping > criteria.maxPing) return false;
      if (criteria.gameMode !== undefined && server.gameMode !== criteria.gameMode) return false;
      if (criteria.mapName !== undefined && server.mapName !== criteria.mapName) return false;
      if (criteria.minRating !== undefined && server.rating < criteria.minRating) return false;
      if (criteria.minRatingCount !== undefined && server.ratingCount < criteria.minRatingCount) return false;
      if (criteria.excludePassworded && server.passworded) return false;
      if (criteria.region !== undefined && server.region !== criteria.region) return false;
      if (criteria.platform !== undefined && server.platform !== criteria.platform) return false;
      if (criteria.minUptime !== undefined && server.uptime < criteria.minUptime) return false;
      if (criteria.tags !== undefined && !criteria.tags.every((t) => server.tags.includes(t))) return false;
      if (criteria.excludeTags !== undefined && criteria.excludeTags.some((t) => server.tags.includes(t))) return false;
      return true;
    });
  }

  /** Create a filter criteria from a URL search string */
  static fromSearchParams(params: URLSearchParams): FilterCriteria {
    const criteria: FilterCriteria = {};
    const minPlayers = params.get('minPlayers');
    if (minPlayers) criteria.minPlayers = parseInt(minPlayers, 10);
    const maxPlayers = params.get('maxPlayers');
    if (maxPlayers) criteria.maxPlayers = parseInt(maxPlayers, 10);
    const maxPing = params.get('maxPing');
    if (maxPing) criteria.maxPing = parseInt(maxPing, 10);
    const gameMode = params.get('gameMode');
    if (gameMode) criteria.gameMode = gameMode;
    const mapName = params.get('mapName');
    if (mapName) criteria.mapName = mapName;
    const minRating = params.get('minRating');
    if (minRating) criteria.minRating = parseFloat(minRating);
    const tags = params.get('tags');
    if (tags) criteria.tags = tags.split(',').map((t) => t.trim());
    const region = params.get('region');
    if (region) criteria.region = region;
    return criteria;
  }

  /** Check if any criteria is set (non-empty filter) */
  static hasCriteria(criteria: FilterCriteria): boolean {
    return (
      criteria.minPlayers !== undefined ||
      criteria.maxPlayers !== undefined ||
      criteria.maxPing !== undefined ||
      !!criteria.gameMode ||
      !!criteria.mapName ||
      criteria.minRating !== undefined ||
      (criteria.tags?.length ?? 0) > 0 ||
      (criteria.excludeTags?.length ?? 0) > 0 ||
      criteria.minRatingCount !== undefined ||
      criteria.excludePassworded ||
      !!criteria.region ||
      !!criteria.platform ||
      criteria.minUptime !== undefined
    );
  }
}
