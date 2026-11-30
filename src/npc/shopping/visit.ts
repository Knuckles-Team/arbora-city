// GAME-NPC-SHOPPING-R001

/**
 * Shop visit by an NPC.
 * GAME-NPC-SHOPPING-R001
 */

import type { NpcId, ShoppingSession } from '../base-types.js';

export interface ShopVisit {
  sessionId: string;
  npcId: NpcId;
  shopId: string;
  visitedAt: number;
  completed: boolean;
  itemsBrowsed: number;
  itemsBought: number;
}

const activeVisits = new Map<string, ShopVisit>();
const activeSessions = new Map<NpcId, ShoppingSession>();
let visitIdCounter = 0;

/**
 * Have an NPC visit a shop.
 * GAME-NPC-SHOPPING-R001
 */
export function visitShop(
  npcId: NpcId,
  shopId: string,
  budget: number
): ShopVisit {
  const visit: ShopVisit = {
    sessionId: `visit-${++visitIdCounter}`,
    npcId,
    shopId,
    visitedAt: Date.now(),
    completed: false,
    itemsBrowsed: 0,
    itemsBought: 0,
  };

  activeVisits.set(visit.sessionId, visit);

  // Create shopping session
  activeSessions.set(npcId, {
    sessionId: visit.sessionId,
    npcId,
    items: [],
    budget,
    currentStep: 0,
    state: 'browsing',
    startTime: Date.now(),
  });

  return visit;
}

export function getVisit(sessionId: string): ShopVisit | undefined {
  return activeVisits.get(sessionId);
}

export function getAllVisits(): ShopVisit[] {
  return Array.from(activeVisits.values());
}

export function getActiveSession(npcId: NpcId): ShoppingSession | undefined {
  return activeSessions.get(npcId);
}

export function completeVisit(sessionId: string): boolean {
  const visit = activeVisits.get(sessionId);
  if (visit) {
    visit.completed = true;
    activeSessions.delete(visit.npcId);
    return true;
  }
  return false;
}

export function abortVisit(sessionId: string): boolean {
  return activeVisits.delete(sessionId);
}

/**
 * Clear all visit data (for testing).
 */
export function clearShoppingVisits(): void {
  activeVisits.clear();
  activeSessions.clear();
  visitIdCounter = 0;
}
