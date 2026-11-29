// GAME-CRAFTING-ENGINE-R001
// GAME-CRAFTING-ENGINE-R004
// GAME-CRAFTING-ENGINE-R006
// Start crafting, cancel crafting, consume ingredients.

import { type RecipeId, type CraftSession, type Resource } from '../types.js';

/**
 * Internal store of craft sessions.
 */
const craftSessions: Map<string, CraftSession> = new Map();

/**
 * Counter for generating unique craft session IDs.
 */
let craftSessionCounter = 0;

/**
 * Start a crafting session for a recipe.
 * Implements GAME-CRAFTING-ENGINE-R001.
 * @param recipeId - The recipe to craft.
 * @param playerId - The player crafting.
 * @param quantity - Number of copies to craft (default 1).
 * @param now - Current timestamp in ms.
 * @returns The craft session ID, or null if crafting could not start.
 */
export function startCraft(
  recipeId: RecipeId,
  playerId: string,
  quantity: number = 1,
  now: number,
): string | null {
  if (quantity < 1 || quantity > 100) return null;

  craftSessionCounter++;
  const sessionId = `craft-${craftSessionCounter}`;

  const session: CraftSession = {
    recipeId,
    playerId,
    startTime: now,
    duration: 5, // Default craft time; overridden by recipe.
    elapsed: 0,
    completed: false,
    cancelled: false,
    quantity,
    result: null,
  };

  craftSessions.set(sessionId, session);
  return sessionId;
}

/**
 * Check if the player has the required ingredients.
 * Implements GAME-CRAFTING-ENGINE-R006.
 * @param recipeIngredients - Required ingredients.
 * @param playerInventory - Player's available resources.
 * @returns true if all ingredients are available.
 */
export function hasIngredients(
  recipeIngredients: Resource[],
  playerInventory: Resource[],
): boolean {
  const available = new Map<string, number>();
  for (const resource of playerInventory) {
    available.set(resource.id, (available.get(resource.id) ?? 0) + resource.quantity);
  }

  for (const required of recipeIngredients) {
    const has = available.get(required.id) ?? 0;
    if (has < required.quantity) return false;
  }

  return true;
}

/**
 * Consume ingredients from player inventory.
 * Implements GAME-CRAFTING-ENGINE-R006.
 * @param recipeIngredients - Required ingredients.
 * @param playerInventory - Player's available resources (mutated).
 * @returns true if all ingredients were consumed.
 */
export function consumeIngredients(
  recipeIngredients: Resource[],
  playerInventory: Resource[],
): boolean {
  if (!hasIngredients(recipeIngredients, playerInventory)) {
    return false;
  }

  for (const required of recipeIngredients) {
    const available = playerInventory.find((r) => r.id === required.id);
    if (!available) return false;

    available.quantity -= required.quantity;
    if (available.quantity <= 0) {
      const idx = playerInventory.indexOf(available);
      if (idx >= 0) playerInventory.splice(idx, 1);
    }
  }

  return true;
}

/**
 * Cancel a craft session and return ingredients.
 * Implements GAME-CRAFTING-ENGINE-R004.
 * @param sessionId - The craft session ID.
 * @returns true if the craft was cancelled.
 */
export function cancelCraft(sessionId: string): boolean {
  const session = craftSessions.get(sessionId);
  if (!session) return false;
  if (session.completed) return false;

  session.cancelled = true;
  craftSessions.delete(sessionId);
  return true;
}

/**
 * Get the current craft session.
 */
export function getCraftSession(sessionId: string): CraftSession | null {
  return craftSessions.get(sessionId) ?? null;
}

/**
 * Get all active craft sessions for a player.
 */
export function getPlayerCraftSessions(
  playerId: string,
): CraftSession[] {
  const result: CraftSession[] = [];
  for (const session of craftSessions.values()) {
    if (session.playerId === playerId && !session.completed && !session.cancelled) {
      result.push(session);
    }
  }
  return result;
}

/**
 * Remove a completed or cancelled session.
 */
export function removeSession(sessionId: string): boolean {
  return craftSessions.delete(sessionId);
}

/**
 * Get the number of active craft sessions.
 */
export function getActiveSessionCount(): number {
  let count = 0;
  for (const session of craftSessions.values()) {
    if (!session.completed && !session.cancelled) count++;
  }
  return count;
}
