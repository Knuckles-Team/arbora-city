// <GAME-AUTH-2FA-R001-004>
// <GAME-AUTH-2FA-R002-004>
// <GAME-AUTH-2FA-R003-004>
// <GAME-AUTH-2FA-R004-004>
// <GAME-AUTH-2FA-R005-004>
// <GAME-AUTH-2FA-R006-004>
// <GAME-AUTH-2FA-R007-004>
// <GAME-AUTH-2FA-R008-004>

/**
 * Two-factor authentication module — public API.
 *
 * Exports 2FA enable/verify, recovery codes, device trust management,
 * disable, and force re-authentication.
 *
 * Entry: Called from account settings and login flow.
 */

export {
  enableTwoFa,
  isTwoFaEnabled,
  markVerified,
  isVerified,
  getTwoFaState,
  clearAllState,
} from './enable.js';

export {
  verifyTwoFaCode,
  isEnabled,
  registerState,
} from './verify.js';

export {
  generateRecoveryCodes,
  useRecoveryCode,
  isValidRecoveryCode,
  getRemainingCount,
  clearAllCodes,
} from './recovery.js';

export {
  addTrustedDevice,
  revokeDeviceTrust,
  listTrustedDevices,
  isDeviceTrusted,
  getMaxDevices,
  clearAllDevices,
} from './devices.js';

export {
  disableTwoFa,
  isEnabled as isTwoFaDisabled,
  registerState as registerDisableState,
  getState,
  clearAllState as clearDisableState,
} from './disable.js';

export {
  forceReAuth,
  requires2Fa,
  clearReAuthRequirement,
  registerSession as registerReAuthSession,
  getReAuthCount,
  clearAllSessions,
} from './force.js';

export type {
  TwoFaVerifyResult,
  RecoveryCodeEntry,
  TrustedDevice,
  TwoFaConfig,
} from '../types.js';
