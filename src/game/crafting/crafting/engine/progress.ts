// GAME-CRAFTING-ENGINE-R002
// Track craft progress over time.

import { type CraftSession } from '../types.js';

/**
 * Internal store of craft sessions.
 */
const craftSessions: Map<string, CraftSession> = new Map();

/**
 * Register a craft session for tracking.
 */
export function registerSession(session: CraftSession): void {
  craftSessions.set(session.recipeId + session.playerId, session);
}

/**
 * Get the current craft session by composite key.
 */
function getSession(recipeId: string, playerId: string): CraftSession | null {
  return craftSessions.get(recipeId + playerId) ?? null;
}

/**
 * Advance the craft progress by the given delta time.
 * Implements GAME-CRAFTING-ENGINE-R002.
 * @param recipeId - The recipe being crafted.
 * @param playerId - The player crafting.
 * @param delta - Time elapsed in seconds.
 * @returns The progress as a fraction [0, 1], or null if not found.
 */
export function advanceProgress(
  recipeId: string,
  playerId: string,
  delta: number,
): number | null {
  const session = getSession(recipeId, playerId);
  if (!session) return null;
  if (session.completed || session.cancelled) return null;

  session.elapsed += delta;

  const progress = Math.min(session.elapsed / session.duration, 1);

  // Auto-complete if progress reaches 100%
  if (progress >= 1) {
    session.completed = true;
  }

  return progress;
}

/**
 * Get the current progress of a craft.
 * @returns Progress fraction [0, 1], or null if not crafting.
 */
export function getProgress(
  recipeId: string,
  playerId: string,
): number | null {
  const session = getSession(recipeId, playerId);
  if (!session) return null;
  if (session.completed) return 1;
  if (session.cancelled) return 0;

  return session.elapsed / session.duration;
}

/**
 * Check if a craft is complete.
 */
export function isComplete(recipeId: string, playerId: string): boolean {
  const session = getSession(recipeId, playerId);
  return session?.completed ?? false;
}

/**
 * Check if a craft has been cancelled.
 */
export function isCancelled(recipeId: string, playerId: string): boolean {
  const session = getSession(recipeId, playerId);
  return session?.cancelled ?? false;
}

/**
 * Check if a craft is in progress.
 */
export function isInProgress(recipeId: string, playerId: string): boolean {
  const session = getSession(recipeId, playerId);
  return session !== null && !session.completed && !session.cancelled;
}

/**
 * Get the remaining time for a craft.
 * @returns Remaining seconds, or null if not found.
 */
export function getRemainingTime(
  recipeId: string,
  playerId: string,
): number | null {
  const session = getSession(recipeId, playerId);
  if (!session) return null;

  const remaining = session.duration - session.elapsed;
  return remaining > 0 ? remaining : 0;
}

/**
 * Reset all sessions for a player.
 */
export function resetPlayerSessions(playerId: string): void {
  for (const key of [...craftSessions.keys()]) {
    if (key.includes(playerId)) {
      craftSessions.delete(key);
    }
  }
}
