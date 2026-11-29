// <GAME-SAVE-CONFLICTS>-index
export {
  detectConflict,
  hasConflict,
  getConflict,
  getAllConflicts,
  clearConflicts,
} from './detect.js';

export {
  resolveConflict,
  resolveByVersion,
} from './resolve.js';

export {
  logConflict,
  getConflictLog,
  getConflictLogForSlot,
  getUnresolvedConflicts,
  clearConflictLog,
} from './log.js';
