// GAME-ITEMS-DESTROY-R002 — Show a destruction confirmation prompt
// spec: GAME-ITEMS-DESTROY-R002

import { type InventoryItem } from '../types.js';

export interface DestroyConfirmationState {
  itemId: string;
  instanceId: string;
  quantity: number;
  itemName: string;
  confirmed: boolean;
  dismissed: boolean;
  pending: boolean;
}

export interface DestroyConfirmResult {
  confirmed: boolean;
  state: DestroyConfirmationState;
  action: 'confirm' | 'dismiss';
}

/**
 * Create a pending destruction confirmation prompt.
 */
export function createDestroyConfirmation(
  item: InventoryItem,
  quantity: number,
): DestroyConfirmationState {
  return {
    itemId: item.definitionId,
    instanceId: item.instanceId,
    quantity,
    itemName: item.definitionId,
    confirmed: false,
    dismissed: false,
    pending: true,
  };
}

/**
 * Confirm item destruction.
 */
export function confirmDestroy(state: DestroyConfirmationState): DestroyConfirmResult {
  return {
    confirmed: true,
    state: { ...state, confirmed: true, pending: false },
    action: 'confirm',
  };
}

/**
 * Dismiss the destruction confirmation (cancel the destruction).
 */
export function dismissDestroy(state: DestroyConfirmationState): DestroyConfirmResult {
  return {
    confirmed: false,
    state: { ...state, dismissed: true, pending: false },
    action: 'dismiss',
  };
}

/** Check if a destruction confirmation is still pending. */
export function isDestroyPending(state: DestroyConfirmationState): boolean {
  return state.pending;
}

/** Check if the user confirmed destruction. */
export function wasDestroyConfirmed(state: DestroyConfirmationState): boolean {
  return state.confirmed;
}
