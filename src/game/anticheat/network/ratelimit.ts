// <GAME-ANTICHEAT-NETWORK-R002>
// Rate limiting — limits the rate of packets from a player.

import type { NetworkPacket, RateLimitResult, NetworkAntiCheatConfig } from './types.js';
import { DEFAULT_NETWORK_CONFIG } from './types.js';

/** Minimum window size in milliseconds */
export const MIN_WINDOW_MS = 100;

export interface RateLimitState {
  [playerId: string]: RateLimitWindow;
}

export interface RateLimitWindow {
  timestamps: number[];
  windowStart: number;
  windowEnd: number;
}

/**
 * Creates a new rate limit window state for a player.
 */
export function createRateLimitWindow(): RateLimitWindow {
  return {
    timestamps: [],
    windowStart: 0,
    windowEnd: 0,
  };
}

/**
 * Checks if a packet is allowed under the rate limit.
 * Uses a sliding window approach.
 */
export function checkRateLimit(
  packet: NetworkPacket,
  state: RateLimitState,
  config: Partial<NetworkAntiCheatConfig> = {},
): RateLimitResult {
  const c = { ...DEFAULT_NETWORK_CONFIG, ...config };
  const now = packet.timestamp;

  // Initialize window for player if needed
  if (!state[packet.playerId]) {
    state[packet.playerId] = createRateLimitWindow();
  }

  const window = state[packet.playerId];

  // Prune old entries outside the window
  const windowStart = now - c.windowDurationMs;
  window.timestamps = window.timestamps.filter((ts) => ts >= windowStart);

  // Count packets in current window
  window.timestamps.push(now);
  const count = window.timestamps.length;

  return {
    allowed: count <= c.maxPacketsPerSecond,
    currentRate: count,
    maxRate: c.maxPacketsPerSecond,
    windowMs: c.windowDurationMs,
  };
}

/**
 * Updates the rate limit state after processing a packet.
 */
export function updateRateLimit(
  packet: NetworkPacket,
  state: RateLimitState,
  allowed: boolean,
): void {
  // If not allowed, remove the timestamp (don't count)
  if (!allowed && state[packet.playerId]) {
    const window = state[packet.playerId];
    if (window.timestamps.length > 0) {
      window.timestamps.pop();
    }
  }
}

/**
 * Resets the rate limit state for a player.
 */
export function resetRateLimit(playerId: string, state: RateLimitState): void {
  delete state[playerId];
}

/**
 * Gets the current rate for a player.
 */
export function getCurrentRate(playerId: string, state: RateLimitState): number {
  return state[playerId]?.timestamps.length ?? 0;
}
