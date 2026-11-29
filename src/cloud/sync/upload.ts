// <GAME-CLOUD-SYNC-R002>-R002

import { uploadSaveData } from '../storage/upload.js';

/**
 * Upload save data to the cloud as part of a sync.
 * @param slotId - The save slot ID.
 * @param data - The data to upload.
 * @returns true if upload succeeded.
 */
export function upload(slotId: string, data: unknown): boolean {
  const result = uploadSaveData(slotId, data);
  return result.success;
}
