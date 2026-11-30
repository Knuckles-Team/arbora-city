// GAME-CRAFTING-ENGINE-R004
// Cancel an in-progress craft.

import { CraftSession } from '../types.js';

/**
 * Internal store of craft sessions.
 */
const sessions: Map<string, CraftSession> = new Map();

/**
 * Register a session for tracking.
 */
export function registerSession(session: CraftSession): void {
  sessions.set(session.recipeId, session);
}

/**
 * Cancel a craft session.
 * Implements GAME-CRAFTING-ENGINE-R004.
 * @param recipeId - The recipe being crafted.
 * @param playerId - The player who initiated the craft.
 * @returns true if the craft was cancelled.
 */
export function cancelCraft(
  recipeId: string,
  playerId: string,
): boolean {
  const session = sessions.get(recipeId);
  if (!session) return false;
  if (session.playerId !== playerId) return false;
  if (session.completed) return false;
  if (session.cancelled) return false;

  session.cancelled = true;
  return true;
}

/**
 * Get the cancellation status of a craft.
 */
export function isCancelled(
  recipeId: string,
  playerId: string,
): boolean {
  const session = sessions.get(recipeId);
  if (!session || session.playerId !== playerId) return false;
  return session.cancelled;
}

/**
 * Clean up a cancelled session.
 */
export function cleanupCancelled(recipeId: string): boolean {
  const session = sessions.get(recipeId);
  if (!session || !session.cancelled) return false;
  sessions.delete(recipeId);
  return true;
}

/**
 * Get all cancelled sessions for a player.
 */
export function getPlayerCancelledSessions(
  playerId: string,
): CraftSession[] {
  const result: CraftSession[] = [];
  for (const session of sessions.values()) {
    if (session.playerId === playerId && session.cancelled) {
      result.push(session);
    }
  }
  return result;
}

/**
 * Re-export alias for isCancelled, matching the engine index.
 */
export const isCraftCancelled = isCancelled;
