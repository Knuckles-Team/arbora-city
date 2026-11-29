// <GAME-JOIN-SERVERLIST-R007>-R007

import type { ServerRating } from '../../types/join.js';
import { getServer } from './query.js';

/**
 * Rate a server after playing on it.
 * @param rating - The rating submission (server, rating, player).
 * @returns true if the rating was recorded.
 */
export function rateServer(rating: ServerRating): boolean {
  const server = getServer(rating.serverId);
  if (!server) {
    return false;
  }

  // Clamp rating to 1-5
  const clampedRating = Math.max(1, Math.min(5, rating.rating));

  // Recalculate average rating
  const oldTotal = server.rating * server.ratedBy;
  server.ratedBy += 1;
  server.rating = (oldTotal + clampedRating) / server.ratedBy;

  return true;
}

/**
 * Get the current rating for a server.
 * @param serverId - The server ID.
 * @returns The rating or undefined.
 */
export function getServerRating(serverId: string): number | undefined {
  const server = getServer(serverId);
  return server ? server.rating : undefined;
}
