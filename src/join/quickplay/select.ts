// <GAME-JOIN-QUICKPLAY-R002>-R002

import type { ServerEntry, ServerFilter, ServerSort } from '../../types/join.js';

/**
 * Select the best available server based on region, ping, and player count.
 * Uses a scoring heuristic: lower ping and closer to half capacity is better.
 * @param servers - The list of available servers.
 * @param preferences - Optional player preferences (region, etc.).
 * @returns The best server or undefined if no servers available.
 */
export function selectBestServer(
  servers: ServerEntry[],
  preferences: { region?: string; maxPing?: number } = {},
): ServerEntry | undefined {
  if (servers.length === 0) {
    return undefined;
  }

  // Filter by max ping if specified
  const filtered = preferences.maxPing
    ? servers.filter((s) => s.ping <= (preferences.maxPing ?? Infinity))
    : servers;

  if (filtered.length === 0) {
    return undefined;
  }

  // Filter by region if specified
  const regionFiltered = preferences.region
    ? filtered.filter((s) => s.region === preferences.region)
    : filtered;

  const candidates = regionFiltered.length > 0 ? regionFiltered : filtered;

  // Score each server: lower ping is better, closer to half capacity is better
  let best: ServerEntry | undefined;
  let bestScore = Infinity;

  for (const server of candidates) {
    const score = calculateServerScore(server);
    if (score < bestScore) {
      bestScore = score;
      best = server;
    }
  }

  return best;
}

/**
 * Calculate a quality score for a server. Lower is better.
 * @param server - The server to score.
 * @returns The score (lower is better).
 */
function calculateServerScore(server: ServerEntry): number {
  // Ping is the primary factor (0-500ms range)
  const pingScore = server.ping / 500;

  // Capacity score: 0 when at capacity, 1 when empty
  const capacityRatio = server.playerCount / server.maxPlayers;
  const capacityScore = Math.abs(capacityRatio - 0.5); // Best when half full

  // Rating bonus: higher rated servers score lower
  const ratingScore = 1 - server.rating / 5;

  return pingScore + capacityScore * 2 + ratingScore * 0.5;
}
