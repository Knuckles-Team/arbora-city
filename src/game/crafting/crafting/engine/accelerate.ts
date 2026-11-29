// GAME-CRAFTING-ENGINE-R008
// Accelerate craft time using a boost item.

import { type CraftSession } from '../types.js';

/**
 * Internal store of craft sessions.
 */
const sessions: Map<string, CraftSession> = new Map();

/**
 * Register a session for acceleration tracking.
 */
export function registerSession(session: CraftSession): void {
  sessions.set(session.recipeId, session);
}

/**
 * Accelerate a craft by applying a boost item.
 * Implements GAME-CRAFTING-ENGINE-R008.
 * @param recipeId - The recipe being crafted.
 * @param acceleration - Time saved in seconds.
 * @returns true if the craft was accelerated.
 */
export function accelerateCraft(
  recipeId: string,
  acceleration: number,
): boolean {
  const session = sessions.get(recipeId);
  if (!session) return false;
  if (session.completed) return false;
  if (session.cancelled) return false;

  if (acceleration <= 0) return false;

  // Reduce the remaining time
  const remaining = session.duration - session.elapsed;
  const newRemaining = Math.max(remaining - acceleration, 0);

  // Adjust elapsed time
  session.elapsed = session.duration - newRemaining;

  // Auto-complete if acceleration finishes the craft
  if (session.elapsed >= session.duration) {
    session.elapsed = session.duration;
    session.completed = true;
  }

  return true;
}

/**
 * Apply multiple accelerations to a single craft.
 */
export function applyAccelerations(
  recipeId: string,
  accelerations: number[],
): boolean {
  const totalAcceleration = accelerations.reduce((sum, a) => sum + a, 0);
  return accelerateCraft(recipeId, totalAcceleration);
}

/**
 * Check if a craft has been accelerated.
 */
export function isAccelerated(recipeId: string): boolean {
  const session = sessions.get(recipeId);
  if (!session) return false;
  return session.elapsed > 0 && session.elapsed < session.duration;
}

/**
 * Get the accelerated remaining time for a craft.
 */
export function getAcceleratedTime(recipeId: string): number | null {
  const session = sessions.get(recipeId);
  if (!session) return null;

  const remaining = session.duration - session.elapsed;
  return remaining > 0 ? remaining : 0;
}

/**
 * Clear all acceleration state.
 */
export function clearAcceleration(_recipeId: string): void {
  // Just reset - acceleration is stateless in this implementation.
}

/**
 * Get the acceleration multiplier applied to a craft.
 */
export function getAccelerationMultiplier(recipeId: string): number {
  const session = sessions.get(recipeId);
  if (!session) return 1;

  if (session.duration === 0) return 1;
  return Math.max(session.elapsed / session.duration, 1);
}
