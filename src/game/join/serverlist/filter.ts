// <GAME-JOIN-SERVERLIST-R002>-R002

import type { ServerEntry, ServerFilter } from '../../types/join.js';
import { queryServerList } from './query.js';

/**
 * Filter the server list by game mode, region, player count, and rating.
 * @param filter - The filter criteria.
 * @returns The filtered server list.
 */
export function filterServers(filter: ServerFilter): ServerEntry[] {
  return applyFilters([...queryServerList()], filter);
}

/**
 * Apply filter criteria to a given list of servers.
 * @param servers - The servers to filter.
 * @param filter - The filter criteria.
 * @returns The filtered list.
 */
export function applyFilters(servers: ServerEntry[], filter: ServerFilter): ServerEntry[] {
  return servers.filter((server) => {
    if (filter.gameMode && server.gameMode !== filter.gameMode) return false;
    if (filter.region && server.region !== filter.region) return false;
    if (filter.minPlayers && server.playerCount < filter.minPlayers) return false;
    if (filter.maxPlayers && server.playerCount >= filter.maxPlayers) return false;
    if (filter.minRating && server.rating < filter.minRating) return false;
    return true;
  });
}
