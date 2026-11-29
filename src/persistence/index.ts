// <GAME-PERSISTENCE>-index
export { initStorage, saveGame, getDB } from './save.js';
export { loadGame } from './load.js';
export { versionSave, getCurrentVersion } from './version.js';
export { createBackup, getBackupsForSlot, getBackup, clearBackups } from './backup.js';
export { restoreFromBackup } from './restore.js';
export { deleteSave } from './delete.js';
export { listSaves, registerSaveSlot, unregisterSaveSlot } from './list.js';
export { validateSaveData, computeChecksum } from './validate.js';

export * from './types.js';
