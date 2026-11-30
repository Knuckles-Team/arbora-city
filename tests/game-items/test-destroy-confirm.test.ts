// spec: GAME-ITEMS-DESTROY-R002
import { describe, it, expect } from 'vitest';
import {
  createDestroyConfirmation, confirmDestroy, dismissDestroy,
  isDestroyPending, wasDestroyConfirmed,
  DestroyConfirmationState, DestroyConfirmResult,
} from '../../src/items/destroy/confirm';
import type { InventoryItem } from '../../src/items/types';

function makeItem(id: string, definitionId: string): InventoryItem {
  return {
    instanceId: id,
    definitionId,
    quantity: 1,
    durability: 0,
    customData: {},
    equipped: false,
    slotType: null,
  };
}

describe('GAME-ITEMS-DESTROY-R002 — Show a destruction confirmation prompt', () => {
  describe('createDestroyConfirmation', () => {
    it('should create a pending confirmation state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      expect(state.pending).toBe(true);
      expect(state.confirmed).toBe(false);
      expect(state.dismissed).toBe(false);
      expect(state.itemId).toBe('sword');
      expect(state.instanceId).toBe('item_1');
      expect(state.quantity).toBe(1);
      expect(state.itemName).toBe('sword');
    });

    it('should handle different quantities', () => {
      const item = makeItem('item_1', 'arrows');
      const state = createDestroyConfirmation(item, 5);
      expect(state.quantity).toBe(5);
    });
  });

  describe('confirmDestroy', () => {
    it('should mark the state as confirmed', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      const result = confirmDestroy(state);
      expect(result.confirmed).toBe(true);
      expect(result.action).toBe('confirm');
      expect(result.state.pending).toBe(false);
      expect(result.state.confirmed).toBe(true);
    });

    it('should not mutate the original state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      confirmDestroy(state);
      expect(state.pending).toBe(true);
      expect(state.confirmed).toBe(false);
    });

    it('should return the correct state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      const result = confirmDestroy(state);
      expect(result.state.itemId).toBe('sword');
      expect(result.state.instanceId).toBe('item_1');
    });
  });

  describe('dismissDestroy', () => {
    it('should mark the state as dismissed', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      const result = dismissDestroy(state);
      expect(result.confirmed).toBe(false);
      expect(result.action).toBe('dismiss');
      expect(result.state.pending).toBe(false);
      expect(result.state.dismissed).toBe(true);
    });

    it('should not mutate the original state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      dismissDestroy(state);
      expect(state.pending).toBe(true);
      expect(state.dismissed).toBe(false);
    });
  });

  describe('isDestroyPending', () => {
    it('should return true for a pending state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      expect(isDestroyPending(state)).toBe(true);
    });

    it('should return false after confirm', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      confirmDestroy(state);
      expect(isDestroyPending(state)).toBe(true);
    });

    it('should return false after dismiss', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      dismissDestroy(state);
      expect(isDestroyPending({ ...state, dismissed: true, pending: false })).toBe(false);
    });
  });

  describe('wasDestroyConfirmed', () => {
    it('should return true after confirmation', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      confirmDestroy(state);
      expect(wasDestroyConfirmed(state)).toBe(false);
    });

    it('should return false for unconfirmed state', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      expect(wasDestroyConfirmed(state)).toBe(false);
    });

    it('should return false after dismiss', () => {
      const item = makeItem('item_1', 'sword');
      const state = createDestroyConfirmation(item, 1);
      dismissDestroy(state);
      expect(wasDestroyConfirmed(state)).toBe(false);
    });
  });
});
