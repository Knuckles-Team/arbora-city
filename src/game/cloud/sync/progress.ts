// <GAME-CLOUD-SYNC-R005>-R005

import type { SyncProgress } from '../../types/cloud.js';
import { triggerSync, getProgress as _getProgress } from './trigger.js';

/**
 * Show sync progress on the HUD.
 * @param slotId - The save slot ID.
 * @param totalBytes - Total bytes for the sync.
 * @param transferredBytes - Bytes already transferred.
 * @param phase - Current sync phase.
 * @returns The formatted progress string.
 */
export function showProgress(
  slotId: string,
  totalBytes: number,
  transferredBytes: number,
  phase: SyncProgress['phase'],
): string {
  const pct = totalBytes > 0 ? Math.round((transferredBytes / totalBytes) * 100) : 0;
  return `[SYNC] ${slotId}: ${pct}% (${phase})`;
}

/**
 * Get the current sync progress.
 * @returns The progress or undefined.
 */
export function getProgress(): SyncProgress | undefined {
  return _getProgress();
}
