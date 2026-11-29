// <GAME-CLOUD-STORAGE-R006>-R006
// <GAME-CLOUD-SYNC-R005>-R005

import type { CloudSyncStatus } from '../../persistence/types.js';
import { SyncStatus } from '../../persistence/types.js';

/** In-memory sync status store. */
const syncStatuses: Map<string, CloudSyncStatus> = new Map();

/** Global connection status. */
let connectedStatus = true;

/**
 * Set the sync status for a save slot.
 * @param slotId - The save slot ID.
 * @param status - The sync status.
 * @param lastSyncedAt - Optional last synced timestamp.
 * @param lastError - Optional last error message.
 */
export function setSyncStatus(
  slotId: string,
  status: SyncStatus,
  lastSyncedAt?: number,
  lastError?: string,
): void {
  const existing = syncStatuses.get(slotId);
  if (existing) {
    existing.status = status;
    existing.lastSyncedAt = lastSyncedAt ?? existing.lastSyncedAt;
    existing.lastError = lastError;
  } else {
    syncStatuses.set(slotId, {
      slotId,
      status,
      lastSyncedAt,
      lastError,
      pendingQueueSize: 0,
    });
  }
}

/**
 * Get the sync status for a save slot.
 * @param slotId - The save slot ID.
 * @returns The sync status or undefined.
 */
export function getSyncStatus(slotId: string): CloudSyncStatus | undefined {
  return syncStatuses.get(slotId);
}

/**
 * Get the overall cloud status report.
 * @returns The status report.
 */
export function getCloudStatus(): import('../../types/cloud.js').CloudStatusReport {
  return {
    connected: connectedStatus,
    lastSyncedAt: getLastSyncTime(),
    pendingOps: getQueuePendingCount(),
    storageUsedBytes: getTotalStorageUsed(),
    storageLimitBytes: 1_073_741_824, // 1 GB limit
    status: getMostWorrisomeStatus(),
  };
}

/**
 * Show sync progress (for HUD display).
 * @param totalBytes - Total bytes to transfer.
 * @param transferredBytes - Bytes already transferred.
 * @param phase - Current sync phase.
 * @returns The progress object.
 */
export function showSyncProgress(
  totalBytes: number,
  transferredBytes: number,
  phase: import('../../types/cloud.js').SyncProgress['phase'],
): import('../../types/cloud.js').SyncProgress {
  return {
    totalBytes,
    transferredBytes,
    phase,
  };
}

// Helpers
function getLastSyncTime(): number | undefined {
  let latest: number | undefined;
  for (const status of syncStatuses.values()) {
    if (status.lastSyncedAt && (!latest || status.lastSyncedAt > latest)) {
      latest = status.lastSyncedAt;
    }
  }
  return latest;
}

function getQueuePendingCount(): number {
  return queueSize;
}

let queueSize = 0;

function getTotalStorageUsed(): number {
  let total = 0;
  for (const status of syncStatuses.values()) {
    // In production, sum actual stored data sizes
    total += 0;
  }
  return total;
}

function getMostWorrisomeStatus(): SyncStatus {
  const priority: SyncStatus[] = [
    SyncStatus.Error,
    SyncStatus.Conflict,
    SyncStatus.Syncing,
    SyncStatus.Unsynced,
    SyncStatus.Synced,
  ];
  for (const status of priority) {
    for (const s of syncStatuses.values()) {
      if (s.status === status) return status;
    }
  }
  return SyncStatus.Synced;
}
