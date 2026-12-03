// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.2
// spec: CITY-RUNTIME-R004.3
// spec: CITY-RUNTIME-R004.3
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.2
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.1
// spec: CITY-RUNTIME-R004.2
// spec: CITY-RUNTIME-R004.2
// <CITY-RUNTIME-R004.5>-R008
// <CITY-RUNTIME-R004.4>-R001
// <CITY-RUNTIME-R004.4>-R002
// <CITY-RUNTIME-R004.4>-R003
// <CITY-RUNTIME-R004.4>-R004
// <CITY-ONLINE-R010.2>-R001
// <CITY-ONLINE-R010.2>-R002
// <CITY-ONLINE-R010.2>-R003
// <CITY-RUNTIME-R004.3>-R001
// <CITY-RUNTIME-R004.3>-R002
// <CITY-RUNTIME-R004.3>-R003
// <CITY-RUNTIME-R004.2>-R001
// <CITY-RUNTIME-R004.2>-R002
// <CITY-RUNTIME-R004.2>-R003
// <CITY-RUNTIME-R004.5>-R001
// <CITY-RUNTIME-R004.5>-R002
// <CITY-RUNTIME-R004.5>-R003
// <CITY-RUNTIME-R004.5>-R001
// <CITY-RUNTIME-R004.5>-R002
// <CITY-RUNTIME-R004.5>-R003
// <CITY-ONLINE-R010.1>-R001
// <CITY-ONLINE-R010.1>-R002
// <CITY-ONLINE-R010.1>-R003
// <CITY-ONLINE-R010.2>-R004
// <CITY-ONLINE-R010.1>-R005
// <CITY-ONLINE-R010.1>-R006
// <CITY-ONLINE-R010.3>-R007
// <CITY-ONLINE-R010.1>-R008
// <CITY-ONLINE-R010.1>-R001
// <CITY-ONLINE-R010.1>-R002
// <CITY-ONLINE-R010.1>-R003
// <CITY-ONLINE-R010.2>-R004
// <CITY-ONLINE-R010.1>-R005
// <CITY-ONLINE-R010.3>-R001
// <CITY-ONLINE-R010.3>-R002
// <CITY-RUNTIME-R004.2>-R003
// <CITY-ONLINE-R010.3>-R004
// <CITY-RUNTIME-R004.2>-R001
// <CITY-RUNTIME-R004.2>-R002
// <CITY-RUNTIME-R004.2>-R003
// <CITY-RUNTIME-R004.2>-R004
// <CITY-RUNTIME-R004.2>-R006
// <CITY-RUNTIME-R004.3>-R003
// <CITY-RUNTIME-R004.3>-R005

/**
 * Current game data schema version. Increment when the save schema changes.
 */
export const CURRENT_SCHEMA_VERSION = 1 as const;

/**
 * Unique identifier for a player session.
 */
export type PlayerId = string;

/**
 * Unique identifier for a save slot.
 */
export type SaveSlotId = string;

/**
 * Unique identifier for a checkpoint.
 */
export type CheckpointId = string;

/**
 * Unique identifier for a backup.
 */
export type BackupId = string;

/**
 * Unique identifier for a version tag.
 */
export type VersionTag = string;

/**
 * Timestamp in milliseconds.
 */
export type Timestamp = number;

/**
 * Position in the game world.
 */
export interface WorldPosition {
  x: number;
  y: number;
  z: number;
}

/**
 * Player state within a save file.
 */
export interface PlayerState {
  playerId: PlayerId;
  playerName: string;
  position: WorldPosition;
  health: number;
  armor: number;
  money: number;
  score: number;
}

/**
 * A save slot metadata record.
 */
export interface SaveSlotMetadata {
  slotId: SaveSlotId;
  version: number;
  createdAt: Timestamp;
  modifiedAt: Timestamp;
  playerState: PlayerState;
  checksum: string;
}

/**
 * A checkpoint record.
 */
export interface CheckpointRecord {
  checkpointId: CheckpointId;
  slotId: SaveSlotId;
  name: string;
  position: WorldPosition;
  createdAt: Timestamp;
  version: number;
}

/**
 * A backup record.
 */
export interface BackupRecord {
  backupId: BackupId;
  slotId: SaveSlotId;
  version: number;
  createdAt: Timestamp;
  parentSaveId?: SaveSlotId;
}

/**
 * A cloud version tag.
 */
export interface CloudVersion {
  versionTag: VersionTag;
  slotId: SaveSlotId;
  uploadedAt: Timestamp;
  checksum: string;
  sizeBytes: number;
}

/**
 * Sync status of a save slot.
 */
export const SyncStatus = {
  Unsynced: 'unsynced',
  Synced: 'synced',
  Syncing: 'syncing',
  Conflict: 'conflict',
  Error: 'error',
} as const;
export type SyncStatus = (typeof SyncStatus)[keyof typeof SyncStatus];

/**
 * Result of a sync operation.
 */
export interface SyncResult {
  slotId: SaveSlotId;
  status: SyncStatus;
  timestamp: Timestamp;
  message?: string;
}

/**
 * A conflict record between local and cloud saves.
 */
export interface SaveConflict {
  slotId: SaveSlotId;
  localVersion: number;
  cloudVersion: number;
  localChecksum: string;
  cloudChecksum: string;
  detectedAt: Timestamp;
  strategy?: ConflictStrategy;
  resolved?: boolean;
}

/**
 * Conflict resolution strategy.
 */
export const ConflictStrategy = {
  KeepLocal: 'keep_local',
  KeepCloud: 'keep_cloud',
  Merge: 'merge',
} as const;
export type ConflictStrategy = (typeof ConflictStrategy)[keyof typeof ConflictStrategy];

/**
 * Encryption key metadata.
 */
export interface EncryptionKey {
  keyId: string;
  algorithm: string;
  createdAt: Timestamp;
  rotatedAt?: Timestamp;
}

/**
 * Compression level (1-9).
 */
export type CompressionLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9;
export const DEFAULT_COMPRESSION_LEVEL: CompressionLevel = 6;

/**
 * Result of a version check.
 */
export interface VersionCheckResult {
  slotId: SaveSlotId;
  detectedVersion: number;
  currentVersion: number;
  isMatch: boolean;
  needsUpgrade: boolean;
}

/**
 * Generic error for persistence operations.
 */
export interface PersistenceError {
  code: string;
  message: string;
  details?: unknown;
}

/**
 * Save operation result.
 */
export interface SaveResult {
  success: boolean;
  slotId?: SaveSlotId;
  error?: PersistenceError;
  encrypted?: boolean;
  compressed?: boolean;
}

/**
 * Load operation result.
 */
export interface LoadResult {
  success: boolean;
  data?: unknown;
  metadata?: SaveSlotMetadata;
  error?: PersistenceError;
  decrypted?: boolean;
  decompressed?: boolean;
}

/**
 * A cloud version history entry.
 */
export interface CloudVersionHistoryEntry {
  versionTag: string;
  slotId: SaveSlotId;
  uploadedAt: Timestamp;
  checksum: string;
  sizeBytes: number;
  isCurrent: boolean;
}

/**
 * A cloud sync queue entry.
 */
export interface SyncQueueEntry {
  id: string;
  slotId: SaveSlotId;
  operation: 'upload' | 'download';
  payload: unknown;
  createdAt: Timestamp;
  retries: number;
}

/**
 * A cloud sync status record.
 */
export interface CloudSyncStatus {
  slotId: SaveSlotId;
  status: SyncStatus;
  lastSyncedAt?: Timestamp;
  lastError?: string;
  pendingQueueSize: number;
}

/**
 * A save conflict log entry.
 */
export interface ConflictLogEntry {
  conflictId: string;
  slotId: SaveSlotId;
  localVersion: number;
  cloudVersion: number;
  localChecksum: string;
  cloudChecksum: string;
  strategy: ConflictStrategy;
  resolvedAt?: Timestamp;
  logAt: Timestamp;
}

/**
 * A backup schedule entry.
 */
export interface BackupSchedule {
  enabled: boolean;
  intervalMs: number;
  maxBackups: number;
  lastRunAt?: Timestamp;
}

/**
 * A checkpoint marker for map display.
 */
export interface CheckpointMarker {
  checkpointId: CheckpointId;
  position: WorldPosition;
  label: string;
  color: string;
  visible: boolean;
}

/**
 * A version change record for data versioning.
 */
export interface VersionChangeRecord {
  version: number;
  description: string;
  changedAt: Timestamp;
  tags?: string[];
}

/**
 * A migration step definition.
 */
export interface MigrationStep {
  fromVersion: number;
  toVersion: number;
  applies: (data: unknown) => unknown;
  rollback: (data: unknown) => unknown;
  validates: (data: unknown) => boolean;
  preserves: string[]; // field paths expected to survive migration
}

/**
 * A changelog entry.
 */
export interface ChangelogEntry {
  version: number;
  description: string;
  createdAt: Timestamp;
  tags: string[];
}

/**
 * Result of an auto-backup creation.
 */
export interface AutoBackupResult {
  success: boolean;
  backupId?: string;
  slotId?: string;
  error?: string;
}

/**
 * Result of a checkpoint load.
 */
export interface CheckpointLoadResult {
  success: boolean;
  checkpointId?: string;
  slotId?: string;
  data?: unknown;
  error?: PersistenceError;
}

/**
 * Data version tag type.
 */
export type DataVersionTag = 'release' | 'hotfix' | 'beta' | 'custom';
