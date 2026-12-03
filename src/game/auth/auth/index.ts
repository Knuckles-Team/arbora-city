// <CITY-ONLINE-R004.5-004>
// <CITY-ONLINE-R004.5-004>

/**
 * Authentication module — public API.
 *
 * Exports core authentication, account registration, session management,
 * error handling, password policy, and password change.
 *
 * Entry: Called from login screen UI and multiplayer session join.
 */

export { authenticate, getSessionInfo, clearAllState } from './auth.js';
export { registerAccount, isPlayerIdAvailable, clearCredentials } from './register.js';
export { refreshSession, storeSession, clearSessions } from './refresh.js';
export { revokeSession, revokeAllSessions, isRevoked, registerSession, clearAllSessions } from './revoke.js';
export { validateToken, validateTokenDetailed, registerToken, clearAllTokens } from './validate.js';
export { createAuthError, formatAuthError, isRateLimitable, buildLoginFailure, isRetryable } from './error.js';
export { passwordPolicy, validatePassword, hashPassword, verifyPassword, isPasswordExpired } from './policy.js';
export { changePassword, registerPassword, clearCredentials as clearChangeCredentials } from './change.js';
export type {
  AuthResult,
  AuthError,
  AuthErrorCode,
  LoginPayload,
  RegisterPayload,
  CredentialPayload,
  SessionInfo,
  PasswordPolicy,
} from './types.js';
