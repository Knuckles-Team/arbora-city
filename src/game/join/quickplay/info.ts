// <GAME-JOIN-QUICKPLAY-R005>-R005

import type { ServerEntry } from '../../types/join.js';

/**
 * Show information about the selected server before connecting.
 * @param server - The server to show info for.
 * @returns A human-readable info string.
 */
export function showServerInfo(server: ServerEntry): string {
  return formatServerInfo(server);
}

/**
 * Format server information as a readable string.
 * @param server - The server to format.
 * @returns The formatted info string.
 */
export function formatServerInfo(server: ServerEntry): string {
  const lines = [
    `Server: ${server.name}`,
    `Region: ${server.region}`,
    `Mode: ${server.gameMode}`,
    `Players: ${server.playerCount}/${server.maxPlayers}`,
    `Ping: ${server.ping}ms`,
    `Rating: ${server.rating.toFixed(1)} (${server.ratedBy} ratings)`,
  ];
  return lines.join(' | ');
}
