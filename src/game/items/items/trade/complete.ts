// GAME-ITEMS-TRADE-R003 — Complete a trade and update inventories
// spec: GAME-ITEMS-TRADE-R003

import { type InventoryItem } from '../types.js';
import { type TradeSession } from './initiate.js';
import { bothConfirmed } from './confirm.js';

export interface TradeCompletionResult {
  success: boolean;
  sessionId: string;
  offererTransferred: number;
  receiverTransferred: number;
  error?: string;
}

/**
 * Complete a trade that has been confirmed by both parties.
 * Moves items between the two inventories.
 */
export function completeTrade(
  offererInventory: Map<string, InventoryItem>,
  receiverInventory: Map<string, InventoryItem>,
  session: TradeSession,
): TradeCompletionResult {
  if (!bothConfirmed(session)) {
    return { success: false, sessionId: session.id, offererTransferred: 0, receiverTransferred: 0, error: 'Trade not confirmed by both parties' };
  }

  let offererTransferred = 0;
  let receiverTransferred = 0;

  // Move offerer's items to receiver's inventory
  for (const { instanceId, quantity } of session.offerItems) {
    const item = offererInventory.get(instanceId);
    if (item && item.quantity >= quantity) {
      item.quantity -= quantity;
      offererTransferred += quantity;
      if (item.quantity <= 0) {
        offererInventory.delete(instanceId);
      }
      // Add to receiver's inventory (create a copy)
      const newId = `${instanceId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      receiverInventory.set(newId, { ...item, instanceId: newId, quantity, customData: { ...item.customData, fromTrade: session.id } });
    }
  }

  // Move receiver's items to offerer's inventory
  for (const { instanceId, quantity } of session.requestItems) {
    const item = receiverInventory.get(instanceId);
    if (item && item.quantity >= quantity) {
      item.quantity -= quantity;
      receiverTransferred += quantity;
      if (item.quantity <= 0) {
        receiverInventory.delete(instanceId);
      }
      const newId = `${instanceId}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      offererInventory.set(newId, { ...item, instanceId: newId, quantity, customData: { ...item.customData, fromTrade: session.id } });
    }
  }

  session.status = 'completed';

  return {
    success: true,
    sessionId: session.id,
    offererTransferred,
    receiverTransferred,
  };
}

/**
 * Roll back a trade that was in progress (items swapped back).
 */
export function rollbackTrade(
  offererInventory: Map<string, InventoryItem>,
  receiverInventory: Map<string, InventoryItem>,
  session: TradeSession,
): boolean {
  // Remove items that were just transferred
  for (let i = 0; i < session.offerItems.length; i++) {
    for (const [newId, item] of receiverInventory.entries()) {
      if (item.customData?.fromTrade === session.id) {
        offererInventory.set(newId, { ...item, instanceId: newId, customData: { ...item.customData, fromTrade: undefined } });
        receiverInventory.delete(newId);
        break;
      }
    }
  }
  for (let i = 0; i < session.requestItems.length; i++) {
    for (const [newId, item] of offererInventory.entries()) {
      if (item.customData?.fromTrade === session.id) {
        receiverInventory.set(newId, { ...item, instanceId: newId, customData: { ...item.customData, fromTrade: undefined } });
        offererInventory.delete(newId);
        break;
      }
    }
  }
  return true;
}
