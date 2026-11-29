// <GAME-JOIN-QUICKPLAY-R004>-R004

import type { ServerEntry } from '../../types/join.js';

/**
 * Create a new server when no public server is available.
 * @param gameMode - The game mode for the new server.
 * @param region - The region for the new server.
 * @returns The newly created server entry.
 */
export function createFallbackServer(
  gameMode: string = 'free_for_all',
  region: string = 'auto',
): ServerEntry {
  // In production, this would provision a new game server instance
  // For MVP, return a simulated server
  return {
    serverId: `server-${Date.now()}`,
    name: `Quick Play Server (${gameMode})`,
    description: `Auto-created ${gameMode} server in ${region}`,
    address: '127.0.0.1',
    port: 7654,
    playerCount: 1,
    maxPlayers: 64,
    gameMode,
    region,
    ping: 0,
    rating: 0,
    ratedBy: 0,
    favorites: [],
  };
}
