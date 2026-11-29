// <GAME-SAVE-AUTOBACKUP>-index
export {
  createAutoBackup,
  getAutoBackups,
  countBackups,
  wouldExceedLimit,
} from './create.js';

export {
  registerSchedule,
  getSchedule,
  isScheduled,
  getAllSchedules,
  getNextBackupTime,
  recordBackupRun,
  getDefaultInterval,
  getMaxBackups,
} from './schedule.js';

export {
  enforceRetention,
  removeBackup,
  registerBackup,
  enforceAllRetention,
  autoBackupStore,
} from './retain.js';
