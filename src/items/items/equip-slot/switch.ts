// GAME-ITEMS-EQUIP-SLOT-R002 — Switch an item between equipment slots
// spec: GAME-ITEMS-EQUIP-SLOT-R002

import { EquipSlot } from '../types.js';
import { validateSlot as validateSlotFn } from './validate.js';

export interface SwitchResult {
  success: boolean;
  fromSlot: string;
  toSlot: string;
  itemId: string;
  error?: string;
}

/**
 * Switch an item from one equip slot to another.
 * The target slot must be compatible with the item's category.
 */
export function switchSlot(
  slots: Map<string, EquipSlot>,
  itemId: string,
  fromSlot: string,
  toSlot: string,
): SwitchResult {
  const fromSlotData = slots.get(fromSlot);
  const toSlotData = slots.get(toSlot);

  if (!fromSlotData) {
    return { success: false, fromSlot, toSlot, itemId, error: `Source slot ${fromSlot} not found` };
  }

  if (fromSlotData.itemId !== itemId) {
    return { success: false, fromSlot, toSlot, itemId, error: `Slot ${fromSlot} does not contain ${itemId}` };
  }

  if (!toSlotData) {
    return { success: false, fromSlot, toSlot, itemId, error: `Target slot ${toSlot} not found` };
  }

  // Check if target slot is compatible with the item's category
  // (validated by validateSlot from validate.js)
  const validation = validateSlotFn(toSlotData, itemId, '');
  if (!validation.valid) {
    return { success: false, fromSlot, toSlot, itemId, error: validation.error };
  }

  // Perform the swap
  const oldItem = fromSlotData.itemId;
  fromSlotData.itemId = null;
  toSlotData.itemId = itemId;

  return { success: true, fromSlot, toSlot, itemId };
}

/** Get the currently equipped item for a slot. */
export function getEquippedItem(slots: Map<string, EquipSlot>, slotType: string): string | null {
  return slots.get(slotType)?.itemId ?? null;
}

/** List all equipped items with their slots. */
export function listEquippedItems(slots: Map<string, EquipSlot>): Array<{ slot: string; itemId: string }> {
  const equipped: Array<{ slot: string; itemId: string }> = [];
  for (const [slot, data] of slots.entries()) {
    if (data.itemId) {
      equipped.push({ slot, itemId: data.itemId });
    }
  }
  return equipped;
}
