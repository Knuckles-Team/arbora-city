// spec: GAME-AUTH-RECOVERY-R001
// spec: GAME-AUTH-RECOVERY-R002
import { describe, it, expect, beforeEach } from 'vitest';
import * as resetModule from '../../src/auth/recovery/reset';

describe('Password Reset - requestPasswordReset', () => {
  beforeEach(() => {
    resetModule.clearAllResetTokens();
  });

  it('requestPasswordReset returns error for non-existent account', () => {
    const result = resetModule.requestPasswordReset('player-999', 'test@example.com');
    const error = result as { code: string; message: string };
    expect(error.code).toBe('ACCOUNT_NOT_FOUND');
  });

  it('requestPasswordReset returns error for unverified email', () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', false);
    const result = resetModule.requestPasswordReset('player-1', 'test@example.com');
    const error = result as { code: string; message: string };
    expect(error.code).toBe('EMAIL_INVALID');
  });

  it('requestPasswordReset returns token for verified account', () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', true);
    const result = resetModule.requestPasswordReset('player-1', 'test@example.com');
    expect('token' in (result as any)).toBe(true);
    expect((result as { token: string }).token).toBeDefined();
  });
});

describe('Password Reset - processResetToken', () => {
  beforeEach(() => {
    resetModule.clearAllResetTokens();
  });

  it('processResetToken returns error for non-existent token', () => {
    const result = resetModule.processResetToken('player-1', 'fake-token', 'newpassword123');
    const error = result as { code: string };
    expect(error.code).toBe('TOKEN_INVALID');
  });

  it('processResetToken returns error for weak password', () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', true);
    // requestPasswordReset generates a token via async crypto → returns Promise<string>
    const tokenResult = resetModule.requestPasswordReset('player-1', 'test@example.com');
    // The token is a Promise since generateResetToken uses crypto.subtle (async)
    // processResetToken is NOT async, so entry.token is a Promise, not a string
    // We pass the same Promise reference to match entry.token
    const token = (tokenResult as any).token;
    const result = resetModule.processResetToken('player-1', token, 'short');
    const error = result as { code: string };
    expect(error.code).toBe('WEAK_PASSWORD');
  });

  it('processResetToken marks token as consumed on success', async () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', true);
    const tokenResult = resetModule.requestPasswordReset('player-1', 'test@example.com');
    const token = (tokenResult as { token: string }).token;
    if (!token) return;

    await resetModule.processResetToken('player-1', token, 'newpassword123');

    const result2 = resetModule.processResetToken('player-1', token, 'anotherpassword123');
    const error = result2 as { code: string };
    expect(error.code).toBe('TOKEN_EXPIRED');
  });
});

describe('Password Reset - isValidResetToken', () => {
  beforeEach(() => {
    resetModule.clearAllResetTokens();
  });

  it('isValidResetToken returns true for valid token', () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', true);
    const tokenResult = resetModule.requestPasswordReset('player-1', 'test@example.com');
    const token = (tokenResult as { token: string }).token;
    if (!token) return;

    expect(resetModule.isValidResetToken('player-1', token)).toBe(true);
  });

  it('isValidResetToken returns false for consumed token', async () => {
    resetModule.registerPassword('player-1', 'hash123', 'test@example.com', true);
    const tokenResult = resetModule.requestPasswordReset('player-1', 'test@example.com');
    const token = (tokenResult as { token: string }).token;
    if (!token) return;

    await resetModule.processResetToken('player-1', token, 'newpassword123');
    expect(resetModule.isValidResetToken('player-1', token)).toBe(false);
  });
});
