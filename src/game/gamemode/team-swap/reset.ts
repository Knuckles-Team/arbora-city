// GAME-GAMEMODE-TEAM-SWAP-R004 — Reset player position on the new team

import { type WorldPosition } from '../../types/mode';

export interface PlayerReset {
  playerId: string;
  newPosition: WorldPosition;
  timestamp: number;
}

const resets: Map<string, PlayerReset> = new Map();

/**
 * Reset player position on the new team.
 * GAME-GAMEMODE-TEAM-SWAP-R004
 */
export function resetPlayerPosition(playerId: string, position: WorldPosition): boolean {
  if (resets.has(playerId)) return false;

  resets.set(playerId, {
    playerId,
    newPosition: { ...position },
    timestamp: Date.now(),
  });

  return true;
}

/**
 * Get the last reset position for a player.
 */
export function getResetPosition(playerId: string): WorldPosition | null {
  const record = resets.get(playerId);
  return record ? { ...record.newPosition } : null;
}

/**
 * Check if a player was reset.
 */
export function wasReset(playerId: string): boolean {
  return resets.has(playerId);
}

/**
 * Clear resets (for testing).
 */
export function clearResets(): void {
  resets.clear();
}
