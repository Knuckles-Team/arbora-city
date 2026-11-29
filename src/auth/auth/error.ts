// spec: GAME-AUTH-R006
// <GAME-AUTH-R006-001>
// <GAME-AUTH-R006-002>
// <GAME-AUTH-R006-003>

import type { AuthError, AuthErrorCode, PlayerId, IpAddress } from './types.js';

/**
 * Create an authentication error with a human-readable message.
 */
export function createAuthError(code: AuthErrorCode, details?: Record<string, unknown>): AuthError {
  const messages: Record<AuthErrorCode, string> = {
    INVALID_CREDENTIALS: 'Invalid credentials provided',
    ACCOUNT_NOT_FOUND: 'Account not found',
    ACCOUNT_LOCKED: 'Account is temporarily locked',
    RATE_LIMITED: 'Too many attempts. Please try again later',
    TOKEN_EXPIRED: 'Session has expired',
    TOKEN_INVALID: 'Session token is invalid',
    TOKEN_REVOKED: 'Session has been revoked',
    INVALID_PASSWORD: 'Current password is incorrect',
    WEAK_PASSWORD: 'Password does not meet security requirements',
    PASSWORD_MISMATCH: 'New password does not match',
    ACCOUNT_EXISTS: 'Account already exists',
    EMAIL_ALREADY_VERIFIED: 'Email is already verified',
    EMAIL_INVALID: 'Email address is invalid',
    TWO_FA_REQUIRED: 'Two-factor authentication is required',
    TWO_FA_DISABLED: 'Two-factor authentication is disabled',
    TWO_FA_INVALID_CODE: 'Authentication code is incorrect',
    RECOVERY_CODE_INVALID: 'Recovery code is invalid or expired',
    RECOVERY_CODE_USED: 'Recovery code has already been used',
    DEVICE_NOT_FOUND: 'Trusted device not found',
    OAUTH_PROVIDER_INVALID: 'OAuth provider is not configured',
    OAUTH_TOKEN_EXCHANGE_FAILED: 'Could not exchange OAuth token',
    OAUTH_STATE_MISMATCH: 'OAuth state parameter mismatch',
    ACCOUNT_DISCONNECTED: 'OAuth account has been disconnected',
    SESSION_ORIGIN_MISMATCH: 'Session origin does not match',
  };

  return {
    code,
    message: messages[code] ?? 'An authentication error occurred',
    details,
  };
}

/**
 * Format an auth error for client display.
 */
export function formatAuthError(error: AuthError): string {
  let output = `${error.code}: ${error.message}`;
  if (error.details) {
    output += ` (${JSON.stringify(error.details)})`;
  }
  return output;
}

/**
 * Check if an error should trigger rate limiting.
 */
export function isRateLimitable(code: AuthErrorCode): boolean {
  return code === 'INVALID_CREDENTIALS' || code === 'ACCOUNT_NOT_FOUND';
}

/**
 * Build a login failure event for security monitoring.
 */
export function buildLoginFailure(
  playerId: PlayerId,
  ipAddress: IpAddress,
  errorCode: AuthErrorCode,
  timestamp: number,
): { playerId: PlayerId; ipAddress: IpAddress; errorCode: AuthErrorCode; timestamp: number } {
  return { playerId, ipAddress, errorCode, timestamp };
}

/**
 * Check if a failure is retryable (the client can correct it).
 */
export function isRetryable(code: AuthErrorCode): boolean {
  return !['ACCOUNT_LOCKED', 'RATE_LIMITED', 'TWO_FA_REQUIRED'].includes(code);
}
