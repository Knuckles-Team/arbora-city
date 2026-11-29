// spec: GAME-AUTH-R001
// spec: GAME-AUTH-R002
// spec: GAME-AUTH-R003
// spec: GAME-AUTH-R004
// spec: GAME-AUTH-R005
// spec: GAME-AUTH-R006
// spec: GAME-AUTH-R007
// spec: GAME-AUTH-R008
// spec: GAME-AUTH-2FA-R001
// spec: GAME-AUTH-2FA-R002
// spec: GAME-AUTH-2FA-R003
// spec: GAME-AUTH-2FA-R004
// spec: GAME-AUTH-2FA-R005
// spec: GAME-AUTH-2FA-R006
// spec: GAME-AUTH-2FA-R007
// spec: GAME-AUTH-2FA-R008
// spec: GAME-AUTH-RECOVERY-R001
// spec: GAME-AUTH-RECOVERY-R002
// spec: GAME-AUTH-RECOVERY-R003
// spec: GAME-AUTH-RECOVERY-R004
// spec: GAME-AUTH-RECOVERY-R005
// spec: GAME-AUTH-RECOVERY-R006
// spec: GAME-AUTH-RECOVERY-R007
// spec: GAME-AUTH-RECOVERY-R008
// spec: GAME-AUTH-SECURITY-R001
// spec: GAME-AUTH-SECURITY-R002
// spec: GAME-AUTH-SECURITY-R003
// spec: GAME-AUTH-SECURITY-R004
// spec: GAME-AUTH-SECURITY-R005
// spec: GAME-AUTH-SECURITY-R006
// spec: GAME-AUTH-SECURITY-R007
// spec: GAME-AUTH-SECURITY-R008
// spec: GAME-AUTH-SOCIAL-R001
// spec: GAME-AUTH-SOCIAL-R002
// spec: GAME-AUTH-SOCIAL-R003
// spec: GAME-AUTH-SOCIAL-R004
// spec: GAME-AUTH-SOCIAL-R005
// spec: GAME-AUTH-SOCIAL-R006
// spec: GAME-AUTH-SOCIAL-R007
// spec: GAME-AUTH-SOCIAL-R008

/**
 * Player authentication types shared across all auth modules.
 */

/** Unique player identifier */
export type PlayerId = string;

/** Email address string (lowercase) */
export type EmailAddress = string;

/** Secure session token (opaque string) */
export type SessionToken = string;

/** Refresh token (opaque string, longer-lived) */
export type RefreshToken = string;

/** Cryptographically random token hex */
export type TokenHex = string;

/** Device fingerprint string */
export type DeviceId = string;

/** IPv4 or IPv6 address string */
export type IpAddress = string;

/** Browser user-agent string */
export type UserAgent = string;

/** Timestamp in milliseconds */
export type Timestamp = number;

/** Two-character country code (ISO 3166-1 alpha-2) */
export type CountryCode = string;

/** Location info from IP geolocation */
export interface LocationInfo {
  city: string;
  region: string;
  country: CountryCode;
  latitude: number;
  longitude: number;
}

/** Authentication credential payload */
export interface CredentialPayload {
  playerId: PlayerId;
  passwordHash: string;
}

/** Login attempt payload */
export interface LoginPayload {
  playerId: PlayerId;
  password: string;
}

/** Registration payload */
export interface RegisterPayload {
  playerId: PlayerId;
  password: string;
  email: EmailAddress;
}

/** Result of an authentication operation */
export interface AuthResult {
  success: boolean;
  playerId?: PlayerId;
  token?: SessionToken;
  refreshToken?: RefreshToken;
  error?: AuthError;
}

/** Authentication error */
export interface AuthError {
  code: AuthErrorCode;
  message: string;
  details?: Record<string, unknown>;
  rateLimited?: boolean;
}

/** Authentication error codes */
export type AuthErrorCode =
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_NOT_FOUND'
  | 'ACCOUNT_LOCKED'
  | 'RATE_LIMITED'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'TOKEN_REVOKED'
  | 'INVALID_PASSWORD'
  | 'WEAK_PASSWORD'
  | 'PASSWORD_MISMATCH'
  | 'ACCOUNT_EXISTS'
  | 'EMAIL_ALREADY_VERIFIED'
  | 'EMAIL_INVALID'
  | 'TWO_FA_REQUIRED'
  | 'TWO_FA_DISABLED'
  | 'TWO_FA_INVALID_CODE'
  | 'RECOVERY_CODE_INVALID'
  | 'RECOVERY_CODE_USED'
  | 'DEVICE_NOT_FOUND'
  | 'OAUTH_PROVIDER_INVALID'
  | 'OAUTH_TOKEN_EXCHANGE_FAILED'
  | 'OAUTH_STATE_MISMATCH'
  | 'ACCOUNT_DISCONNECTED'
  | 'SESSION_ORIGIN_MISMATCH';

/** Session token metadata */
export interface SessionInfo {
  playerId: PlayerId;
  token: SessionToken;
  refreshToken: RefreshToken;
  createdAt: Timestamp;
  expiresAt: Timestamp;
  lastAccessedAt: Timestamp;
  deviceId: DeviceId;
  ipAddress: IpAddress;
  userAgent: UserAgent;
}

/** Password policy rules */
export interface PasswordPolicy {
  minLength: number;
  requireUppercase: boolean;
  requireLowercase: boolean;
  requireDigit: boolean;
  requireSpecial: boolean;
  specialCharacters: string;
  maxAgeDays: number;
}

/** Rate limit configuration */
export interface RateLimitConfig {
  maxAttempts: number;
  windowSeconds: number;
  lockoutDurationSeconds: number;
}

/** 2FA configuration */
export interface TwoFaConfig {
  enabled: boolean;
  secret?: string;
  backupCodes?: string[];
  verified: boolean;
}

/** Trusted device entry */
export interface TrustedDevice {
  deviceId: DeviceId;
  userAgent: UserAgent;
  ipAddress: IpAddress;
  trustedAt: Timestamp;
}

/** 2FA code verification result */
export interface TwoFaVerifyResult {
  success: boolean;
  valid: boolean;
  reason?: string;
}

/** Recovery code entry */
export interface RecoveryCodeEntry {
  code: string;
  consumed: boolean;
  consumedAt?: Timestamp;
}

/** Password reset token */
export interface ResetTokenEntry {
  token: string;
  playerId: PlayerId;
  createdAt: Timestamp;
  expiresAt: Timestamp;
  consumed: boolean;
}

/** Security alert */
export interface SecurityAlert {
  alertId: string;
  playerId: PlayerId;
  type: SecurityAlertType;
  message: string;
  timestamp: Timestamp;
  ipAddress: IpAddress;
  location?: LocationInfo;
}

/** Security alert type */
export type SecurityAlertType =
  | 'SUSPICIOUS_LOGIN'
  | 'BRUTE_FORCE_DETECTED'
  | 'NEW_DEVICE'
  | 'LOCATION_CHANGE'
  | 'PASSWORD_CHANGED'
  | 'ACCOUNT_LOCKED'
  | 'SESSION_REVOKED';

/** Login history entry */
export interface LoginHistoryEntry {
  timestamp: Timestamp;
  ipAddress: IpAddress;
  userAgent: UserAgent;
  location?: LocationInfo;
  success: boolean;
  deviceId: DeviceId;
}

/** Security monitoring state */
export interface SecuritySessionState {
  playerId: PlayerId;
  deviceId: DeviceId;
  originHash: string;
  lastSecretRotation: Timestamp;
  anomalyScore: number;
  failedAttempts: number;
}

/** OAuth provider configuration */
export interface OAuthProviderConfig {
  providerId: string;
  clientId: string;
  clientSecret: string;
  authorizationEndpoint: string;
  tokenEndpoint: string;
  userinfoEndpoint: string;
  scopes: string[];
}

/** OAuth provider */
export type OAuthProviderId = string;

/** OAuth provider type mapping */
export interface OAuthProviderType {
  id: OAuthProviderId;
  displayName: string;
  config: OAuthProviderConfig;
}

/** OAuth authorization URL result */
export interface OAuthAuthorizationResult {
  authorizationUrl: string;
  state: string;
}

/** OAuth token exchange result */
export interface OAuthTokenResult {
  accessToken: string;
  refreshToken?: string;
  expiresAt: Timestamp;
  userInfo: OAuthUserInfo;
}

/** OAuth user info from provider */
export interface OAuthUserInfo {
  providerId: string;
  providerUserId: string;
  email: EmailAddress;
  displayName?: string;
  picture?: string;
}

/** Linked OAuth account */
export interface LinkedOAuthAccount {
  providerId: string;
  providerUserId: string;
  email: EmailAddress;
  displayName?: string;
  linkedAt: Timestamp;
}
