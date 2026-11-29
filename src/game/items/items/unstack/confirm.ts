// GAME-ITEMS-UNSTACK-R002 — Show confirmation for a stack split
// spec: GAME-ITEMS-UNSTACK-R002

import { type InventoryItem } from '../types.js';

export interface SplitConfirmState {
  instanceId: string;
  itemName: string;
  totalQuantity: number;
  splitQuantity: number;
  remainingQuantity: number;
  confirmed: boolean;
  dismissed: boolean;
  pending: boolean;
}

export interface ConfirmSplitResult {
  confirmed: boolean;
  state: SplitConfirmState;
  action: 'confirm' | 'dismiss';
}

/**
 * Create a pending stack split confirmation.
 */
export function createSplitConfirmation(
  item: InventoryItem,
  splitQuantity: number,
): SplitConfirmState {
  return {
    instanceId: item.instanceId,
    itemName: item.definitionId,
    totalQuantity: item.quantity,
    splitQuantity,
    remainingQuantity: item.quantity - splitQuantity,
    confirmed: false,
    dismissed: false,
    pending: true,
  };
}

/**
 * Confirm the stack split.
 */
export function confirmSplit(state: SplitConfirmState): ConfirmSplitResult {
  return {
    confirmed: true,
    state: { ...state, confirmed: true, pending: false },
    action: 'confirm',
  };
}

/**
 * Dismiss the split confirmation.
 */
export function dismissSplit(state: SplitConfirmState): ConfirmSplitResult {
  return {
    confirmed: false,
    state: { ...state, dismissed: true, pending: false },
    action: 'dismiss',
  };
}

/** Check if the split is still pending. */
export function isSplitPending(state: SplitConfirmState): boolean {
  return state.pending;
}

/** Check if the split was confirmed. */
export function wasSplitConfirmed(state: SplitConfirmState): boolean {
  return state.confirmed;
}
