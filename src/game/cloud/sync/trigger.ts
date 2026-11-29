// <GAME-CLOUD-SYNC-R001>-R001

import type { SyncProgress } from '../../types/cloud.js';

/** Current sync state. */
let currentSync: {
  slotId: string;
  phase: SyncProgress['phase'];
  totalBytes: number;
  transferredBytes: number;
  startTime: number;
} | null = null;

/** In-memory callback for sync completion. */
let syncCallback: ((slotId: string) => void) | null = null;

/**
 * Trigger a cloud save sync for a specific slot.
 * @param slotId - The save slot to sync.
 * @param onSyncComplete - Callback when sync completes.
 * @returns true if a sync was triggered.
 */
export function triggerSync(
  slotId: string,
  onSyncComplete?: (slotId: string) => void,
): boolean {
  if (currentSync) {
    return false; // Already syncing
  }

  currentSync = {
    slotId,
    phase: 'preparing',
    totalBytes: 0,
    transferredBytes: 0,
    startTime: Date.now(),
  };

  if (onSyncComplete) {
    syncCallback = onSyncComplete;
  }

  // Simulate sync phases
  simulateSync(slotId);
  return true;
}

/**
 * Cancel the current sync.
 * @returns true if a sync was cancelled.
 */
export function cancelSync(): boolean {
  if (!currentSync) return false;

  currentSync.phase = 'error';
  currentSync = null;
  return true;
}

/**
 * Check if a sync is in progress.
 * @returns true if syncing.
 */
export function isSyncing(): boolean {
  return currentSync !== null;
}

/**
 * Get the current sync progress.
 * @returns The progress or undefined.
 */
export function getProgress(): SyncProgress | undefined {
  if (!currentSync) return undefined;
  return {
    totalBytes: currentSync.totalBytes,
    transferredBytes: currentSync.transferredBytes,
    phase: currentSync.phase,
  };
}

// Simulate sync process (production: actual network I/O)
function simulateSync(slotId: string): void {
  setTimeout(() => {
    if (currentSync?.slotId !== slotId) return;
    currentSync!.phase = 'uploading';
    currentSync!.totalBytes = 4096;
    currentSync!.transferredBytes = 4096;

    setTimeout(() => {
      if (currentSync?.slotId !== slotId) return;
      currentSync!.phase = 'downloading';
      currentSync!.transferredBytes = 2048;

      setTimeout(() => {
        if (currentSync?.slotId !== slotId) return;
        currentSync!.phase = 'verifying';
        currentSync!.transferredBytes = 4096;

        setTimeout(() => {
          if (currentSync?.slotId !== slotId) return;
          currentSync!.phase = 'complete';

          if (syncCallback) {
            syncCallback(slotId);
          }

          currentSync = null;
        }, 500);
      }, 800);
    }, 600);
  }, 300);
}
