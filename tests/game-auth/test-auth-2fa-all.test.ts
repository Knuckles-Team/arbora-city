// spec: GAME-AUTH-2FA-R001
// spec: GAME-AUTH-2FA-R002
// spec: GAME-AUTH-2FA-R003
// spec: GAME-AUTH-2FA-R004
// spec: GAME-AUTH-2FA-R005
// spec: GAME-AUTH-2FA-R006
// spec: GAME-AUTH-2FA-R007
// spec: GAME-AUTH-2FA-R008
import { describe, it, expect, beforeEach, vi } from 'vitest';
import * as enableModule from '../../src/auth/2fa/enable.js';
import * as verifyModule from '../../src/auth/2fa/verify.js';
import * as recoveryModule from '../../src/auth/2fa/recovery.js';
import * as devicesModule from '../../src/auth/2fa/devices.js';
import * as disableModule from '../../src/auth/2fa/disable.js';
import * as forceModule from '../../src/auth/2fa/force.js';

describe('2FA Enable (R001)', () => {
  beforeEach(() => {
    enableModule.clearAllState();
  });

  it('enableTwoFa returns secret and recovery codes', () => {
    const result = enableModule.enableTwoFa('player-1', 'device-1', '192.168.1.1', 'Mozilla');
    expect(result.secret).toBeDefined();
    expect(result.recoveryCodes).toHaveLength(8);
    expect(result.enabledAt).toBeDefined();
  });

  it('isTwoFaEnabled returns true after enabling', () => {
    enableModule.enableTwoFa('player-1', 'device-1', '192.168.1.1', 'Mozilla');
    expect(enableModule.isTwoFaEnabled('player-1')).toBe(true);
  });

  it('isTwoFaEnabled returns false for unknown player', () => {
    expect(enableModule.isTwoFaEnabled('player-999')).toBe(false);
  });

  it('markVerified marks 2FA as verified', () => {
    enableModule.enableTwoFa('player-1', 'device-1', '192.168.1.1', 'Mozilla');
    enableModule.markVerified('player-1');
    expect(enableModule.isVerified('player-1')).toBe(true);
  });

  it('getTwoFaState returns enabled and verified status', () => {
    const state = enableModule.getTwoFaState('player-1');
    expect(state).toBeNull();

    enableModule.enableTwoFa('player-1', 'device-1', '192.168.1.1', 'Mozilla');
    const state2 = enableModule.getTwoFaState('player-1');
    expect(state2!.enabled).toBe(true);
    expect(state2!.verified).toBe(false);
  });
});

describe('2FA Verify (R002)', () => {
  beforeEach(() => {
    verifyModule.registerState('player-1', 'secret');
  });

  it('verifyTwoFaCode returns invalid for wrong format', () => {
    const result = verifyModule.verifyTwoFaCode('player-1', '12345');
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('Code must be 6 digits');
  });

  it('verifyTwoFaCode returns invalid for empty state', () => {
    const result = verifyModule.verifyTwoFaCode('player-999', '123456');
    expect(result.valid).toBe(false);
    expect(result.reason).toBe('Two-factor is not enabled');
  });

  it('isEnabled returns true after registerState', () => {
    expect(verifyModule.isEnabled('player-1')).toBe(true);
  });
});

describe('2FA Recovery Codes (R003, R004)', () => {
  beforeEach(() => {
    recoveryModule.clearAllCodes();
  });

  it('generateRecoveryCodes creates codes', () => {
    const codes = recoveryModule.generateRecoveryCodes('player-1', 8);
    expect(codes).toHaveLength(8);
    for (const code of codes) {
      expect(code).toMatch(/^[A-Z2-9]{8}$/);
    }
  });

  it('generateRecoveryCodes uses default of 8', () => {
    const codes = recoveryModule.generateRecoveryCodes('player-1');
    expect(codes).toHaveLength(8);
  });

  it('useRecoveryCode consumes a code', () => {
    recoveryModule.generateRecoveryCodes('player-1', 8);
    const entries = recoveryModule.generateRecoveryCodes('player-1', 8);
    // Need to get actual codes - generate and use first one
    recoveryModule.generateRecoveryCodes('player-1', 2);
    const remaining = recoveryModule.getRemainingCount('player-1');

    // Generate fresh codes
    recoveryModule.clearAllCodes();
    const codes = recoveryModule.generateRecoveryCodes('player-1', 2);
    expect(recoveryModule.getRemainingCount('player-1')).toBe(2);
    expect(recoveryModule.useRecoveryCode('player-1', codes[0])).toBe(true);
    expect(recoveryModule.getRemainingCount('player-1')).toBe(1);
  });

  it('useRecoveryCode returns false for unknown player', () => {
    expect(recoveryModule.useRecoveryCode('player-999', 'CODE1234')).toBe(false);
  });

  it('isValidRecoveryCode returns true for valid code', () => {
    recoveryModule.clearAllCodes();
    const codes = recoveryModule.generateRecoveryCodes('player-1', 2);
    expect(recoveryModule.isValidRecoveryCode('player-1', codes[0])).toBe(true);
  });

  it('isValidRecoveryCode returns false for consumed code', () => {
    recoveryModule.clearAllCodes();
    const codes = recoveryModule.generateRecoveryCodes('player-1', 2);
    recoveryModule.useRecoveryCode('player-1', codes[0]);
    expect(recoveryModule.isValidRecoveryCode('player-1', codes[0])).toBe(false);
  });

  it('getRemainingCount returns remaining codes', () => {
    recoveryModule.clearAllCodes();
    const codes = recoveryModule.generateRecoveryCodes('player-1', 4);
    expect(recoveryModule.getRemainingCount('player-1')).toBe(4);
    recoveryModule.useRecoveryCode('player-1', codes[0]);
    expect(recoveryModule.getRemainingCount('player-1')).toBe(3);
  });
});

describe('2FA Devices (R005, R006)', () => {
  beforeEach(() => {
    devicesModule.clearAllDevices();
  });

  it('addTrustedDevice adds a device', () => {
    expect(devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1')).toBe(true);
  });

  it('addTrustedDevice returns false for duplicate', () => {
    devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1');
    expect(devicesModule.addTrustedDevice('player-1', 'dev-1', 'Chrome', '192.168.1.2')).toBe(false);
  });

  it('addTrustedDevice enforces limit of 5', () => {
    devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1');
    devicesModule.addTrustedDevice('player-1', 'dev-2', 'Mozilla', '192.168.1.1');
    devicesModule.addTrustedDevice('player-1', 'dev-3', 'Mozilla', '192.168.1.1');
    devicesModule.addTrustedDevice('player-1', 'dev-4', 'Mozilla', '192.168.1.1');
    devicesModule.addTrustedDevice('player-1', 'dev-5', 'Mozilla', '192.168.1.1');
    expect(devicesModule.addTrustedDevice('player-1', 'dev-6', 'Mozilla', '192.168.1.1')).toBe(false);
  });

  it('revokeDeviceTrust removes a device', () => {
    devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1');
    expect(devicesModule.revokeDeviceTrust('player-1', 'dev-1')).toBe(true);
    expect(devicesModule.isDeviceTrusted('player-1', 'dev-1')).toBe(false);
  });

  it('revokeDeviceTrust returns false for unknown device', () => {
    expect(devicesModule.revokeDeviceTrust('player-1', 'dev-999')).toBe(false);
  });

  it('listTrustedDevices returns all devices', () => {
    devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1');
    devicesModule.addTrustedDevice('player-1', 'dev-2', 'Chrome', '192.168.1.2');
    const devices = devicesModule.listTrustedDevices('player-1');
    expect(devices).toHaveLength(2);
  });

  it('isDeviceTrusted returns true for trusted device', () => {
    devicesModule.addTrustedDevice('player-1', 'dev-1', 'Mozilla', '192.168.1.1');
    expect(devicesModule.isDeviceTrusted('player-1', 'dev-1')).toBe(true);
  });

  it('getMaxDevices returns 5', () => {
    expect(devicesModule.getMaxDevices()).toBe(5);
  });
});

describe('2FA Disable (R007)', () => {
  beforeEach(() => {
    disableModule.clearAllState();
  });

  it('disableTwoFa disables 2FA', () => {
    disableModule.registerState('player-1', 'secret');
    expect(disableModule.disableTwoFa('player-1', 'token')).toBe(true);
    expect(disableModule.isEnabled('player-1')).toBe(false);
  });

  it('disableTwoFa returns false for unknown player', () => {
    expect(disableModule.disableTwoFa('player-999', 'token')).toBe(false);
  });

  it('getState returns null for unknown player', () => {
    expect(disableModule.getState('player-999')).toBeNull();
  });
});

describe('2FA Force Re-Auth (R008)', () => {
  beforeEach(() => {
    forceModule.clearAllSessions();
  });

  it('forceReAuth marks all sessions requiring 2FA', () => {
    forceModule.registerSession('player-1', 'token-1');
    forceModule.registerSession('player-1', 'token-2');
    forceModule.registerSession('player-2', 'token-3');

    forceModule.forceReAuth('player-1');
    expect(forceModule.requires2Fa('token-1')).toBe(true);
    expect(forceModule.requires2Fa('token-2')).toBe(true);
    expect(forceModule.requires2Fa('token-3')).toBe(false);
  });

  it('clearReAuthRequirement clears the flag', () => {
    forceModule.registerSession('player-1', 'token-1');
    forceModule.forceReAuth('player-1');
    forceModule.clearReAuthRequirement('token-1');
    expect(forceModule.requires2Fa('token-1')).toBe(false);
  });

  it('getReAuthCount returns count of sessions requiring re-auth', () => {
    forceModule.registerSession('player-1', 'token-1');
    forceModule.registerSession('player-1', 'token-2');
    forceModule.registerSession('player-2', 'token-3');

    forceModule.forceReAuth('player-1');
    expect(forceModule.getReAuthCount('player-1')).toBe(2);
  });

  it('clearAllSessions clears all sessions', () => {
    forceModule.registerSession('player-1', 'token-1');
    forceModule.clearAllSessions();
    expect(forceModule.requires2Fa('token-1')).toBe(false);
  });
});
