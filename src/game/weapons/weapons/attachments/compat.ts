// GAME-WEAPONS-ATTACHMENTS-R004

import type { AttachmentDef, AttachmentSlot, WeaponDef } from '../types.js';
import { getAttachment } from './define.js';

/**
 * Validates attachment compatibility with a weapon and slot.
 * An attachment is compatible if:
 * 1. The slot matches
 * 2. The weapon type is in the attachment's compatible types
 * 3. The slot is supported by the weapon
 * @param attachmentId - The attachment ID
 * @param weaponDef - The weapon definition
 * @param slot - The target slot
 * @returns true if compatible
 */
export function validateCompat(
  attachmentId: string,
  weaponDef: WeaponDef,
  slot: string,
): boolean {
  const attachment: AttachmentDef | undefined = getAttachment(attachmentId);
  if (!attachment) return false;

  // Check slot matches
  if (attachment.slot !== slot) return false;

  // Check weapon type compatibility
  if (!attachment.weaponTypes.includes(weaponDef.type)) return false;

  // Check if weapon supports this slot
  return weaponDef.attachments.includes(slot as AttachmentSlot);
}
