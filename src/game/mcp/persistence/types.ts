// spec: GAME-MCP-PERSISTENCE
// MCP persistence type definitions — save/load/checkpoint/cloud sync exposed via MCP.

import type { JsonValue } from '../core/types.js';

/** Save file metadata */
export interface SaveMeta {
  id: string;
  name: string;
  createdAt: number;
  modifiedAt: number;
  fileSize: number;
  version: string;
  checksum: string;
}

/** Checkpoint definition */
export interface Checkpoint {
  id: string;
  name: string;
  createdAt: number;
  location: { x: number; y: number; z: number };
  description?: string;
}

/** Cloud sync status */
export interface CloudSyncStatus {
  enabled: boolean;
  lastSyncAt?: number;
  conflict?: { local: string; remote: string };
  syncing: boolean;
  error?: string;
}

/** Save game state snapshot */
export interface SaveSnapshot {
  playerState: JsonValue;
  worldState: JsonValue;
  missionState: JsonValue;
  economyState: JsonValue;
  timestamp: number;
  version: string;
}

/** Backup definition */
export interface Backup {
  id: string;
  type: 'manual' | 'auto' | 'checkpoint';
  createdAt: number;
  location: string;
  size: number;
}

/** Persistence operations supported by MCP */
export type PersistenceOp = 'save' | 'load' | 'list' | 'delete' | 'checkpoint_create' | 'checkpoint_load' | 'checkpoint_list' | 'backup_create' | 'backup_list' | 'backup_delete' | 'sync' | 'verify';

export type PersistenceHandler = (params: JsonValue) => Promise<JsonValue>;
