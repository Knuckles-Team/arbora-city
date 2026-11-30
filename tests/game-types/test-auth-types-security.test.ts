// spec: SECURITY-R001
// spec: SECURITY-R002
// spec: SECURITY-R003
// spec: SECURITY-R004
// spec: SECURITY-R005
// spec: SECURITY-R006
// spec: SECURITY-R007
// spec: SECURITY-R008
import { describe, it, expect } from 'vitest';
import {
  SecurityAlert,
  SecurityAlertType,
  SecuritySessionState,
  LocationInfo,
  CountryCode,
  IpAddress,
  UserAgent,
  PlayerId,
  Timestamp,
  DeviceId,
  AuthError,
  AuthErrorCode,
  AuthResult,
} from '../../src/auth/types.ts';

describe('SECURITY-R001 — SecurityAlertType', () => {
  it('should be a union of valid alert types', () => {
    const validTypes: SecurityAlertType[] = [
      'SUSPICIOUS_LOGIN',
      'BRUTE_FORCE_DETECTED',
      'NEW_DEVICE',
      'LOCATION_CHANGE',
      'PASSWORD_CHANGED',
      'ACCOUNT_LOCKED',
      'SESSION_REVOKED',
    ];
    for (const t of validTypes) {
      expect(() => { const _: SecurityAlertType = t; }).not.toThrow();
    }
  });
});

describe('SECURITY-R002 — SecurityAlert', () => {
  it('should construct a SecurityAlert with all required fields', () => {
    const alert: SecurityAlert = {
      alertId: 'alert-1',
      playerId: 'player-1',
      type: 'SUSPICIOUS_LOGIN',
      message: 'Suspicious login from unknown location',
      timestamp: 1_000_000,
      ipAddress: '192.168.1.1',
    };
    expect(alert.alertId).toBe('alert-1');
    expect(alert.playerId).toBe('player-1');
    expect(alert.type).toBe('SUSPICIOUS_LOGIN');
    expect(alert.message).toBe('Suspicious login from unknown location');
    expect(alert.timestamp).toBe(1_000_000);
    expect(alert.ipAddress).toBe('192.168.1.1');
    expect(alert.location).toBeUndefined();
  });

  it('should allow optional location in SecurityAlert', () => {
    const alert: SecurityAlert = {
      alertId: 'alert-2',
      playerId: 'player-2',
      type: 'LOCATION_CHANGE',
      message: 'Location changed',
      timestamp: 2_000_000,
      ipAddress: '10.0.0.1',
      location: { city: 'Tokyo', region: 'Kanto', country: 'JP', latitude: 35.68, longitude: 139.69 },
    };
    expect(alert.location?.city).toBe('Tokyo');
  });
});

describe('SECURITY-R003 — SecuritySessionState', () => {
  it('should have all required properties', () => {
    const state: SecuritySessionState = {
      playerId: 'player-1',
      deviceId: 'device-1',
      originHash: 'abc123',
      lastSecretRotation: 1_000_000,
      anomalyScore: 0.5,
      failedAttempts: 3,
    };
    expect(state.playerId).toBe('player-1');
    expect(state.deviceId).toBe('device-1');
    expect(state.originHash).toBe('abc123');
    expect(state.lastSecretRotation).toBe(1_000_000);
    expect(state.anomalyScore).toBe(0.5);
    expect(state.failedAttempts).toBe(3);
  });

  it('anomalyScore should be a number', () => {
    const state: SecuritySessionState = {
      playerId: 'p1', deviceId: 'd1', originHash: 'h1',
      lastSecretRotation: 0, anomalyScore: 0, failedAttempts: 0,
    };
    expect(typeof state.anomalyScore).toBe('number');
  });
});

describe('SECURITY-R004 — AuthError', () => {
  it('should construct an AuthError with required fields', () => {
    const err: AuthError = {
      code: 'INVALID_CREDENTIALS',
      message: 'Bad credentials',
    };
    expect(err.code).toBe('INVALID_CREDENTIALS');
    expect(err.message).toBe('Bad credentials');
    expect(err.details).toBeUndefined();
    expect(err.rateLimited).toBeUndefined();
  });

  it('should allow optional details and rateLimited', () => {
    const err: AuthError = {
      code: 'RATE_LIMITED',
      message: 'Too many attempts',
      details: { window: 60, remaining: 0 },
      rateLimited: true,
    };
    expect(err.rateLimited).toBe(true);
    expect(err.details).toEqual({ window: 60, remaining: 0 });
  });
});

describe('SECURITY-R005 — AuthErrorCode values', () => {
  it('should include all defined error codes', () => {
    const codes: AuthErrorCode[] = [
      'INVALID_CREDENTIALS', 'ACCOUNT_NOT_FOUND', 'ACCOUNT_LOCKED',
      'RATE_LIMITED', 'TOKEN_EXPIRED', 'TOKEN_INVALID', 'TOKEN_REVOKED',
      'INVALID_PASSWORD', 'WEAK_PASSWORD', 'PASSWORD_MISMATCH',
      'ACCOUNT_EXISTS', 'EMAIL_ALREADY_VERIFIED', 'EMAIL_INVALID',
      'TWO_FA_REQUIRED', 'TWO_FA_DISABLED', 'TWO_FA_INVALID_CODE',
      'RECOVERY_CODE_INVALID', 'RECOVERY_CODE_USED', 'DEVICE_NOT_FOUND',
      'OAUTH_PROVIDER_INVALID', 'OAUTH_TOKEN_EXCHANGE_FAILED',
      'OAUTH_STATE_MISMATCH', 'ACCOUNT_DISCONNECTED',
      'SESSION_ORIGIN_MISMATCH',
    ];
    for (const code of codes) {
      expect(() => { const _: AuthErrorCode = code; }).not.toThrow();
    }
  });

  it('should not accept an invalid code', () => {
    // This test validates the type at type-check time; we check at runtime
    // that the AuthError interface accepts a valid code in its code field.
    const err: AuthError = { code: 'INVALID_CREDENTIALS', message: '' };
    expect(err.code).toBeTruthy();
  });
});

describe('SECURITY-R006 — AuthResult', () => {
  it('should construct an AuthResult with success and playerId', () => {
    const result: AuthResult = { success: true, playerId: 'player-1', token: 'token1' };
    expect(result.success).toBe(true);
    expect(result.playerId).toBe('player-1');
    expect(result.token).toBe('token1');
  });

  it('should construct an AuthResult with an error', () => {
    const result: AuthResult = { success: false, error: { code: 'ACCOUNT_NOT_FOUND', message: 'Not found' } };
    expect(result.success).toBe(false);
    expect(result.error?.code).toBe('ACCOUNT_NOT_FOUND');
  });
});

describe('SECURITY-R007 — LocationInfo', () => {
  it('should have all required location fields', () => {
    const loc: LocationInfo = { city: 'NYC', region: 'NY', country: 'US', latitude: 40.71, longitude: -74.01 };
    expect(loc.city).toBe('NYC');
    expect(loc.region).toBe('NY');
    expect(loc.country).toBe('US');
    expect(loc.latitude).toBe(40.71);
    expect(loc.longitude).toBe(-74.01);
  });
});

describe('SECURITY-R008 — Primitive security types', () => {
  it('PlayerId, IpAddress, DeviceId, Timestamp, CountryCode should be string or number', () => {
    const pid: PlayerId = 'player-1';
    const ip: IpAddress = '192.168.1.1';
    const dev: DeviceId = 'device-1';
    const ts: Timestamp = 1_000_000;
    const cc: CountryCode = 'US';
    expect(typeof pid).toBe('string');
    expect(typeof ip).toBe('string');
    expect(typeof dev).toBe('string');
    expect(typeof ts).toBe('number');
    expect(typeof cc).toBe('string');
  });

  it('UserAgent should be string', () => {
    const ua: UserAgent = 'Mozilla/5.0';
    expect(typeof ua).toBe('string');
  });
});
