// <GAME-JOIN-SERVERLIST-R004>-R004

import type { ServerEntry } from '../../types/join.js';
import { connectDirect } from '../ip/connect.js';

/**
 * Connect to a selected server from the list.
 * @param server - The server to connect to.
 * @returns true if the connection was initiated.
 */
export function connectFromList(server: ServerEntry): boolean {
  if (!server) {
    return false;
  }

  // Use the IP join system to connect
  const result = connectDirect(server.address, server.port);
  return result.connected;
}
