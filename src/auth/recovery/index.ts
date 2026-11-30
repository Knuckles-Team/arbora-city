// <GAME-AUTH-RECOVERY-R001-004>
// <GAME-AUTH-RECOVERY-R002-004>
// <GAME-AUTH-RECOVERY-R003-004>
// <GAME-AUTH-RECOVERY-R004-004>
// <GAME-AUTH-RECOVERY-R005-004>
// <GAME-AUTH-RECOVERY-R006-004>
// <GAME-AUTH-RECOVERY-R007-004>
// <GAME-AUTH-RECOVERY-R008-004>

/**
 * Account recovery module — public API.
 *
 * Exports password reset, email verification, recovery emails,
 * security alerts, login history, full session revocation,
 * and account deletion.
 *
 * Entry: Called from login and account settings.
 */

export {
  requestPasswordReset,
  processResetToken,
  isValidResetToken,
  registerPassword,
  clearAllResetTokens,
} from './reset.js';

export {
  verifyEmail,
  isVerified,
  startVerification,
  registerAccount,
  getEmail,
  clearAllAccounts,
} from './verify.js';

export {
  addRecoveryEmail,
  listRecoveryEmails,
  removeRecoveryEmail,
  getRecoveryEmail,
  getMaxRecoveryEmails,
} from './recovery.js';

export {
  sendSecurityAlert,
  shouldAlert,
  getSecurityAlerts,
  clearAlerts,
  getAlertsSince,
} from './alert.js';

export {
  recordLogin,
  getLoginHistory,
  isSuspiciousLogin,
  getLoginCount,
  registerHistory,
  clearAllHistory,
} from './history.js';

export {
  revokeAllSessions,
  isActiveSession,
  getActiveSessionCount,
  getAllActiveSessions,
} from './revoke.js';

export {
  requestAccountDeletion,
  getDeletionStatus,
  waitingPeriodElapsed,
  cancelDeletionRequest,
  finalizeDeletion,
  registerDeletion,
  clearAllDeletionRequests,
} from './delete.js';

export type {
  ResetTokenEntry,
  SecurityAlert,
  SecurityAlertType,
  LoginHistoryEntry,
  LocationInfo,
} from '../types.js';
