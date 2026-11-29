// <GAME-SAVE-LOAD>-index
// <GAME-SAVE-CHECKPOINTS>-index
// <GAME-SAVE-CONFLICTS>-index
// <GAME-SAVE-AUTOBACKUP>-index
// <GAME-SAVE-VERSION-CHECK>-index

export { createSaveSlot, slotExists, getAllSlots, removeSlot, MAX_SAVE_SLOTS } from './create.js';
export { saveGame } from './save.js';
export { loadGame } from './load.js';
export { deleteSlot } from './delete.js';
export { listSaveSlots, listAllSlots } from './list.js';
export { verifySaveData, verifyAllSlots } from './verify.js';
export { versionSaveData, getCurrentVersion } from './version.js';
export { encryptSaveData, decryptSaveData } from './encrypt.js';

// Checkpoints
export * from './checkpoints/index.js';

// Conflicts
export * from './conflicts/index.js';

// Auto-backup
export * from './autobackup/index.js';

// Version check
export * from './version-check/index.js';
