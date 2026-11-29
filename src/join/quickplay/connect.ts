// <GAME-JOIN-QUICKPLAY-R003>-R003

import type { ServerEntry } from '../../types/join.js';

/**
 * Connect to the selected best server.
 * @param server - The server to connect to.
 * @returns true if the connection was initiated.
 */
export function connectToSelected(server: ServerEntry): boolean {
  if (!server) {
    return false;
  }

  // In production, this would:
  // 1. Close the quick play UI
  // 2. Display a connecting screen
  // 3. Establish the WebSocket connection
  // For MVP, we just return success
  return true;
}
