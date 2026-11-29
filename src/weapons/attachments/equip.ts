// GAME-WEAPONS-ATTACHMENTS-R002
// GAME-WEAPONS-ATTACHMENTS-R003
// GAME-WEAPONS-ATTACHMENTS-R004
// GAME-WEAPONS-ATTACHMENTS-R007

import type { AttachmentId, AttachmentSlot, WeaponState, WeaponDef } from '../types.js';
import { getAttachment } from './define.js';
import { validateCompat } from './compat.js';

/**
 * Current weapon attachment state per weapon instance.
 */
interface WeaponAttachmentState {
  activeSlots: Map<AttachmentSlot, AttachmentId>;
}

/** Global state: weapon ID -> attachment state */
const weaponAttachmentState: Map<string, WeaponAttachmentState> = new Map();

/**
 * Initializes attachment state for a weapon.
 */
function getOrCreateWeaponState(weaponId: string): WeaponAttachmentState {
  let state = weaponAttachmentState.get(weaponId);
  if (!state) {
    state = { activeSlots: new Map() };
    weaponAttachmentState.set(weaponId, state);
  }
  return state;
}

/**
 * Equips an attachment to a compatible weapon slot.
 * @param weaponId - The weapon instance ID
 * * @param attachmentId - The attachment ID to equip
 * @param weaponDef - The weapon definition (for compatibility check)
 * @param slot - The slot to equip to
 * @returns true if equipped successfully
 */
export function equipAttachment(
  weaponId: string,
  attachmentId: AttachmentId,
  weaponDef: WeaponDef,
  slot: AttachmentSlot,
): boolean {
  const attachment = getAttachment(attachmentId);
  if (!attachment) return false;

  // Check slot compatibility
  if (attachment.slot !== slot) return false;

  // Check weapon type compatibility
  if (!weaponDef.type) return false;
  const weaponTypes = (weaponDef as { type?: string }).type as string;
  if (!attachment.weaponTypes.includes(weaponTypes as any)) {
    return false;
  }

  const state = getOrCreateWeaponState(weaponId);
  state.activeSlots.set(slot, attachmentId);
  return true;
}

/**
 * Unequips an attachment from a weapon slot.
 * @param weaponId - The weapon instance ID
 * @param slot - The slot to unequip from
 * @returns The attachment ID that was removed, or undefined
 */
export function unequipAttachment(
  weaponId: string,
  slot: AttachmentSlot,
): AttachmentId | undefined {
  const state = weaponAttachmentState.get(weaponId);
  if (!state) return undefined;

  const removed = state.activeSlots.get(slot);
  if (removed) {
    state.activeSlots.delete(slot);
  }
  return removed;
}

/**
 * Validates attachment compatibility with a weapon and slot.
 * @param attachmentId - The attachment ID
 * @param weaponDef - The weapon definition
 * @param slot - The target slot
 * @returns Whether the attachment is compatible
 */
export function validateCompatibility(
  attachmentId: AttachmentId,
  weaponDef: WeaponDef,
  slot: AttachmentSlot,
): boolean {
  return validateCompat(attachmentId, weaponDef, slot);
}

/**
 * Swaps one attachment for another on a weapon.
 * Removes the old attachment and installs the new one.
 * @param weaponId - The weapon instance ID
 * @param attachmentId - New attachment ID
 * @param weaponDef - The weapon definition
 * @param slot - The slot to swap into
 * @returns The old attachment ID that was replaced, or undefined
 */
export function swapAttachments(
  weaponId: string,
  attachmentId: AttachmentId,
  weaponDef: WeaponDef,
  slot: AttachmentSlot,
): AttachmentId | undefined {
  const oldAttachment = unequipAttachment(weaponId, slot);
  if (oldAttachment) {
    equipAttachment(weaponId, attachmentId, weaponDef, slot);
  }
  return oldAttachment;
}

/**
 * Gets all active attachments for a weapon.
 */
export function getActiveAttachments(weaponId: string): Map<AttachmentSlot, AttachmentId> {
  const state = weaponAttachmentState.get(weaponId);
  if (!state) return new Map();
  return new Map(state.activeSlots);
}
