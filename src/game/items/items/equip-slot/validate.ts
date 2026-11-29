// GAME-ITEMS-EQUIP-SLOT-R003 — Validate that an item fits in an assigned slot
// spec: GAME-ITEMS-EQUIP-SLOT-R003

import { type EquipSlot, type ItemCategory } from '../types.js';

export interface Validation {
  valid: boolean;
  error?: string;
  slot: string;
  itemId: string;
}

/**
 * Validate that an item is compatible with a slot.
 * Checks the slot's compatibleTypes against the item's category.
 */
export function validateSlot(
  slot: EquipSlot,
  itemId: string,
  itemCategory?: string,
): Validation {
  if (!slot.itemId && !slot.compatibleTypes.length) {
    return { valid: false, error: 'Slot is not configured', slot: slot.slotType, itemId };
  }

  // If no item category is provided, accept any item
  if (!itemCategory) {
    return { valid: true, slot: slot.slotType, itemId };
  }

  // Check if the item category is in the slot's compatible types
  if (slot.compatibleTypes.includes(itemCategory as ItemCategory)) {
    return { valid: true, slot: slot.slotType, itemId };
  }

  return {
    valid: false,
    error: `Item category "${itemCategory}" is not compatible with slot "${slot.slotType}"`,
    slot: slot.slotType,
    itemId,
  };
}

/**
 * Validate a full slot assignment (item + slot + item category).
 */
export function validateAssignment(
  slots: Map<string, EquipSlot>,
  itemId: string,
  slotType: string,
  itemCategory: string,
): Validation {
  const slot = slots.get(slotType);
  if (!slot) {
    return { valid: false, error: `Slot ${slotType} does not exist`, slot: slotType, itemId };
  }

  return validateSlot(slot, itemId, itemCategory);
}

/** Check if a slot is occupied. */
export function isSlotOccupied(slot: EquipSlot): boolean {
  return slot.itemId !== null;
}

/** Check if a slot is empty and available. */
export function isSlotAvailable(slot: EquipSlot): boolean {
  return slot.itemId === null;
}
