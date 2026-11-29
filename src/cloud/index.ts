// <GAME-CLOUD>-index
// Cloud storage, sync, versioning, and migration

export * as storage from './storage/index.js';
export * as sync from './sync/index.js';
export * as versioning from './versioning/index.js';

export { uploadSaveData } from './storage/upload.js';
export { downloadSaveData } from './storage/download.js';
export { syncBidirectional, syncData } from './storage/sync.js';
export { resolveConflict, detectConflict } from './storage/conflict.js';
export { queueOp, processQueue, clearQueue } from './storage/queue.js';
export { getSyncStatus, getCloudStatus } from './storage/status.js';
export { trackVersion, getVersions, getCurrentVersion } from './storage/version.js';
export { deleteCloudData } from './storage/delete.js';
export { triggerSync, cancelSync, isSyncing } from './sync/trigger.js';
export { resolveConflict as syncResolveConflict } from './sync/resolve.js';
export { versionSave, rollbackToVersion, migrateSave, listVersions } from './versioning/index.js';
