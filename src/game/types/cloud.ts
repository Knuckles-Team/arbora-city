// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.2
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.3
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.2
// spec: CITY-ONLINE-R010.1
// spec: CITY-ONLINE-R010.3
// spec: CITY-ONLINE-R010.3
// <CITY-RUNTIME-R004.2>-R003
// <CITY-ONLINE-R010.3>-R004

import type { SyncStatus } from '../persistence/types.js';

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
