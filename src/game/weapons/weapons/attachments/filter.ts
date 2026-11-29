// GAME-WEAPONS-ATTACHMENTS-R008

import type { AttachmentSlot } from '../types.js';
import { getAllAttachments, AttachmentEngine } from './define.js';

/**
 * Filters attachments by slot.
 * @param slot - The slot to filter by
 * @returns List of attachment IDs matching the slot
 */
export function filterAttachmentsBySlot(slot: AttachmentSlot): string[] {
  const engine = new AttachmentEngine();
  return engine.getBySlot(slot).map((a) => a.id);
}
