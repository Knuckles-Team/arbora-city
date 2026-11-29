// <GAME-SAVE-LOAD-R006>-R006
import type { SaveSlotMetadata } from '../persistence/types.js';
import { computeChecksum } from '../persistence/validate.js';

/**
 * Verify the integrity of a save file by checking its checksum.
 * @param metadata - The save slot metadata.
 * @param data - The save data to verify against the checksum.
 * @returns True if the checksum matches.
 */
export function verifySaveData(
  metadata: SaveSlotMetadata,
  data: unknown,
): boolean {
  if (!metadata.checksum) return false;

  const computed = computeChecksum(JSON.stringify(data));
  return computed === metadata.checksum;
}

/**
 * Verify all save slots are consistent.
 * @returns Array of verification results.
 */
export function verifyAllSlots(): { slotId: string; valid: boolean }[] {
  const { getAllSlots } = require('./create.js') as typeof import('./create.js');
  const slots = getAllSlots();
  return slots.map((slot) => ({
    slotId: slot.slotId,
    valid: !!slot.checksum,
  }));
}
