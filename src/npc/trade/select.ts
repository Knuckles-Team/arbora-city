// GAME-NPC-TRADE-R002

/**
 * Select items for trading.
 * GAME-NPC-TRADE-R002
 */

import type { NpcId } from '../base-types.js';
import type { TradeItem } from './open.js';
import { getActiveTrade, activeSessions } from './open.js';

export interface SelectedItem {
  sessionId: string;
  itemId: string;
  quantity: number;
  selectedAt: number;
}

const selectedItems = new Map<string, SelectedItem>();

/**
 * Select items for trading.
 * GAME-NPC-TRADE-R002
 */
export function selectShopItem(
  sessionId: string,
  itemId: string,
  quantity: number
): SelectedItem {
  const session = getActiveTrade(sessionId);
  if (!session) {
    throw new Error(`Trade session '${sessionId}' not found`);
  }
  if (!session.active) {
    throw new Error(`Trade session '${sessionId}' is not active`);
  }

  const selected: SelectedItem = {
    sessionId,
    itemId,
    quantity,
    selectedAt: Date.now(),
  };
  selectedItems.set(itemId, selected);
  return selected;
}

export function getItem(sessionId: string, itemId: string): SelectedItem | undefined {
  return selectedItems.get(itemId);
}

export function getSelectedItemsForSession(sessionId: string): SelectedItem[] {
  const result: SelectedItem[] = [];
  for (const item of selectedItems.values()) {
    if (item.sessionId === sessionId) {
      result.push(item);
    }
  }
  return result;
}

export function removeSelected(itemId: string): boolean {
  return selectedItems.delete(itemId);
}

export function clearSelectedForSession(sessionId: string): void {
  for (const [itemId, item] of selectedItems) {
    if (item.sessionId === sessionId) {
      selectedItems.delete(itemId);
    }
  }
}
