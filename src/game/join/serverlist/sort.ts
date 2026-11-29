// <GAME-JOIN-SERVERLIST-R003>-R003

import type { ServerEntry, ServerSort } from '../../types/join.js';

/**
 * Sort the server list by the specified criteria.
 * @param servers - The servers to sort.
 * @param sort - The sort criteria.
 * @returns The sorted list (new array).
 */
export function sortServers(servers: ServerEntry[], sort: ServerSort): ServerEntry[] {
  return setSort([...servers], sort);
}

/**
 * Sort a list of servers in place and return it.
 * @param servers - The servers to sort (mutated and returned).
 * @param sort - The sort criteria.
 * @returns The sorted list.
 */
export function setSort(servers: ServerEntry[], sort: ServerSort): ServerEntry[] {
  const direction = sort.direction === 'asc' ? 1 : -1;

  servers.sort((a, b) => {
    switch (sort.by) {
      case 'playerCount':
        return direction * (a.playerCount - b.playerCount);
      case 'ping':
        return direction * (a.ping - b.ping);
      case 'rating':
        return direction * (b.rating - a.rating); // Higher rating first
      case 'name':
        return direction * a.name.localeCompare(b.name);
      default:
        return 0;
    }
  });

  return servers;
}
