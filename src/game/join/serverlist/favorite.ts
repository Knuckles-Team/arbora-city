// <GAME-JOIN-SERVERLIST-R005>-R005
// <GAME-JOIN-SERVERLIST-R006>-R006

import type { ServerEntry } from '../../types/join.js';
import { getServer } from './query.js';

/** In-memory favorites store: playerId -> Set of server IDs */
const favorites: Map<string, Set<string>> = new Map();

/**
 * Add a server to a player's favorites.
 * @param serverId - The server to favorite.
 * @param playerId - The player favoriting.
 * @returns true if the server was added.
 */
export function addFavorite(serverId: string, playerId: string): boolean {
  let playerFavs = favorites.get(playerId);
  if (!playerFavs) {
    playerFavs = new Set();
    favorites.set(playerId, playerFavs);
  }
  const wasAlreadyFavorited = playerFavs.has(serverId);
  playerFavs.add(serverId);

  // Also update the server's favorites list
  const server = getServer(serverId);
  if (server && !server.favorites.includes(playerId)) {
    server.favorites.push(playerId);
  }

  return !wasAlreadyFavorited;
}

/**
 * Remove a server from a player's favorites.
 * @param serverId - The server to unfavorite.
 * @param playerId - The player removing the favorite.
 * @returns true if the server was removed.
 */
export function removeFavorite(serverId: string, playerId: string): boolean {
  const playerFavs = favorites.get(playerId);
  if (!playerFavs) {
    return false;
  }

  const removed = playerFavs.delete(serverId);

  // Also update the server's favorites list
  const server = getServer(serverId);
  if (server) {
    server.favorites = server.favorites.filter((id) => id !== playerId);
  }

  return removed;
}

/**
 * Check if a server is favorited by a player.
 * @param serverId - The server to check.
 * @param playerId - The player to check.
 * @returns true if favorited.
 */
export function isFavorite(serverId: string, playerId: string): boolean {
  const playerFavs = favorites.get(playerId);
  return playerFavs ? playerFavs.has(serverId) : false;
}

/**
 * Get all favorited servers for a player.
 * @param playerId - The player ID.
 * @returns Array of server IDs.
 */
export function getPlayerFavorites(playerId: string): string[] {
  const playerFavs = favorites.get(playerId);
  return playerFavs ? Array.from(playerFavs) : [];
}

/**
 * Get the server's favorite count.
 * @param serverId - The server ID.
 * @returns Number of favorites.
 */
export function getFavoriteCount(serverId: string): number {
  const server = getServer(serverId);
  return server ? server.favorites.length : 0;
}
