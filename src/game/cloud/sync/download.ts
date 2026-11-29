// <GAME-CLOUD-SYNC-R003>-R003

import { downloadSaveData } from '../storage/download.js';

/**
 * Download save data from the cloud as part of a sync.
 * @param slotId - The save slot ID.
 * @returns The downloaded data or undefined.
 */
export function download(slotId: string): unknown {
  const result = downloadSaveData(slotId);
  if (result.success) {
    return result.data;
  }
  return undefined;
}
