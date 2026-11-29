// <GAME-JOIN-SERVERLIST-R008>-R008

import { queryServerList } from './query.js';

/**
 * Search the server list by name or description.
 * Case-insensitive partial matching.
 * @param query - The search string.
 * @returns Matching server entries.
 */
export function searchServers(query: string): import('../../types/join.js').ServerEntry[] {
  const servers = queryServerList();
  const searchLower = query.toLowerCase();

  return servers.filter(
    (server) =>
      server.name.toLowerCase().includes(searchLower) ||
      server.description.toLowerCase().includes(searchLower),
  );
}
