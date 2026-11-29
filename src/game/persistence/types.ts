// spec: GAME-PERSISTENCE-R001
// spec: GAME-PERSISTENCE-R002
// spec: GAME-PERSISTENCE-R003
// spec: GAME-PERSISTENCE-R004
// spec: GAME-PERSISTENCE-R005
// spec: GAME-PERSISTENCE-R006
// spec: GAME-PERSISTENCE-R007
// spec: GAME-PERSISTENCE-R008
// spec: GAME-SAVE-LOAD-R001
// spec: GAME-SAVE-LOAD-R002
// spec: GAME-SAVE-LOAD-R003
// spec: GAME-SAVE-LOAD-R004
// spec: GAME-SAVE-LOAD-R005
// spec: GAME-SAVE-LOAD-R006
// spec: GAME-SAVE-LOAD-R007
// <GAME-SAVE-LOAD-R008>-R008
// <GAME-SAVE-CHECKPOINTS-R001>-R001
// <GAME-SAVE-CHECKPOINTS-R002>-R002
// <GAME-SAVE-CHECKPOINTS-R003>-R003
// <GAME-SAVE-CHECKPOINTS-R004>-R004
// <GAME-SAVE-CONFLICTS-R001>-R001
// <GAME-SAVE-CONFLICTS-R002>-R002
// <GAME-SAVE-CONFLICTS-R003>-R003
// <GAME-SAVE-AUTOBACKUP-R001>-R001
// <GAME-SAVE-AUTOBACKUP-R002>-R002
// <GAME-SAVE-AUTOBACKUP-R003>-R003
// <GAME-SAVE-VERSION-CHECK-R001>-R001
// <GAME-SAVE-VERSION-CHECK-R002>-R002
// <GAME-SAVE-VERSION-CHECK-R003>-R003
// <GAME-PERSISTENCE-ENCRYPTION-R001>-R001
// <GAME-PERSISTENCE-ENCRYPTION-R002>-R002
// <GAME-PERSISTENCE-ENCRYPTION-R003>-R003
// <GAME-PERSISTENCE-COMPRESSION-R001>-R001
// <GAME-PERSISTENCE-COMPRESSION-R002>-R002
// <GAME-PERSISTENCE-COMPRESSION-R003>-R003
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
// <GAME-DATA-MIGRATION-R001>-R001
// <GAME-DATA-MIGRATION-R002>-R002
// <GAME-DATA-MIGRATION-R003>-R003
// <GAME-DATA-MIGRATION-R004>-R004
// <GAME-DATA-MIGRATION-R005>-R005
// <GAME-DATA-MIGRATION-R006>-R006
// <GAME-DATA-VERSIONING-R001>-R001
// <GAME-DATA-VERSIONING-R002>-R002
// <GAME-DATA-VERSIONING-R003>-R003
// <GAME-DATA-VERSIONING-R004>-R004
// <GAME-DATA-VERSIONING-R005>-R005
// <GAME-DATA-VERSIONING-R006>-R006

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
