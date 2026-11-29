// <GAME-CLOUD-STORAGE-R001>-R001
// <GAME-CLOUD-STORAGE-R002>-R002
// <GAME-CLOUD-STORAGE-R003>-R003
// <GAME-CLOUD-STORAGE-R004>-R004
// <GAME-CLOUD-STORAGE-R005>-R005
// <GAME-CLOUD-STORAGE-R006>-R006
// <GAME-CLOUD-STORAGE-R007>-R007
// <GAME-CLOUD-STORAGE-R008>-R008
// <GAME-CLOUD-SYNC-R001>-R001
// <GAME-CLOUD-SYNC-R002>-R002
// <GAME-CLOUD-SYNC-R003>-R003
// <GAME-CLOUD-SYNC-R004>-R004
// <GAME-CLOUD-SYNC-R005>-R005
// <GAME-CLOUD-VERSIONING-R001>-R001
// <GAME-CLOUD-VERSIONING-R002>-R002
// <GAME-CLOUD-VERSIONING-R003>-R003
// <GAME-CLOUD-VERSIONING-R004>-R004

import type { SyncStatus, CloudVersion } from '../persistence/types.js';

/** Cloud storage backend configuration. */
export interface CloudConfig {
  endpoint: string;
  playerId: string;
  autoSync: boolean;
  syncIntervalMs: number;
}

/** Upload result from cloud storage. */
export interface UploadResult {
  success: boolean;
  versionTag?: string;
  sizeBytes?: number;
  error?: string;
}

/** Download result from cloud storage. */
export interface DownloadResult {
  success: boolean;
  data?: unknown;
  versionTag?: string;
  error?: string;
}

/** Sync operation result. */
export interface SyncOpResult {
  success: boolean;
  direction: 'upload' | 'download' | 'merge';
  conflict?: boolean;
  error?: string;
}

/** Conflict resolution decision. */
export interface ConflictDecision {
  winner: 'local' | 'cloud';
  mergedData?: unknown;
}

/** Queue operation. */
export interface SyncQueueOp {
  id: string;
  slotId: string;
  operation: 'upload' | 'download' | 'delete';
  data: unknown;
  createdAt: number;
  retryCount: number;
  maxRetries: number;
}

/** Cloud storage metadata for a data item. */
export interface CloudItemMeta {
  itemId: string;
  slotId: string;
  versionTag: string;
  sizeBytes: number;
  uploadedAt: number;
  checksum: string;
  isCurrent: boolean;
}

/** Cloud storage status report. */
export interface CloudStatusReport {
  connected: boolean;
  lastSyncedAt?: number;
  pendingOps: number;
  storageUsedBytes: number;
  storageLimitBytes: number;
  status: SyncStatus;
}

/** Sync progress update. */
export interface SyncProgress {
  totalBytes: number;
  transferredBytes: number;
  phase: 'preparing' | 'uploading' | 'downloading' | 'verifying' | 'complete' | 'error';
  currentFile?: string;
  error?: string;
}
