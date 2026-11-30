// spec: SOCIAL-R001
// spec: SOCIAL-R002
// spec: SOCIAL-R003
// spec: SOCIAL-R004
// spec: SOCIAL-R005
// spec: SOCIAL-R006
// spec: SOCIAL-R007
// spec: SOCIAL-R008
import { describe, it, expect } from 'vitest';
import {
  OAuthProviderConfig,
  OAuthProviderId,
  OAuthProviderType,
  OAuthAuthorizationResult,
  OAuthTokenResult,
  OAuthUserInfo,
  LinkedOAuthAccount,
  LoginPayload,
  RegisterPayload,
  CredentialPayload,
  LoginHistoryEntry,
} from '../../src/auth/types.ts';

describe('SOCIAL-R001 — OAuthProviderConfig', () => {
  it('should have all required OAuth config fields', () => {
    const config: OAuthProviderConfig = {
      providerId: 'google',
      clientId: 'client-id',
      clientSecret: 'client-secret',
      authorizationEndpoint: 'https://accounts.google.com/oauth/authorize',
      tokenEndpoint: 'https://oauth2.googleapis.com/token',
      userinfoEndpoint: 'https://www.googleapis.com/oauth2/v2/userinfo',
      scopes: ['openid', 'email', 'profile'],
    };
    expect(config.providerId).toBe('google');
    expect(config.clientId).toBe('client-id');
    expect(config.clientSecret).toBe('client-secret');
    expect(config.authorizationEndpoint).toContain('oauth/authorize');
    expect(config.tokenEndpoint).toContain('token');
    expect(config.userinfoEndpoint).toContain('userinfo');
    expect(config.scopes).toEqual(['openid', 'email', 'profile']);
  });
});

describe('SOCIAL-R002 — OAuthProviderType', () => {
  it('should contain id, displayName, and config', () => {
    const provider: OAuthProviderType = {
      id: 'discord',
      displayName: 'Discord',
      config: {
        providerId: 'discord',
        clientId: 'dc-client',
        clientSecret: 'dc-secret',
        authorizationEndpoint: 'https://discord.com/oauth2/authorize',
        tokenEndpoint: 'https://discord.com/api/oauth2/token',
        userinfoEndpoint: 'https://discord.com/api/users/@me',
        scopes: ['identify', 'email'],
      },
    };
    expect(provider.id).toBe('discord');
    expect(provider.displayName).toBe('Discord');
    expect(provider.config.scopes).toContain('identify');
  });

  it('displayName should be a non-empty string', () => {
    const provider: OAuthProviderType = {
      id: 'github',
      displayName: 'GitHub',
      config: {
        providerId: 'github',
        clientId: 'gh-client',
        clientSecret: 'gh-secret',
        authorizationEndpoint: 'https://github.com/login/oauth/authorize',
        tokenEndpoint: 'https://github.com/login/oauth/access_token',
        userinfoEndpoint: 'https://api.github.com/user',
        scopes: ['read:user'],
      },
    };
    expect(provider.displayName.length).toBeGreaterThan(0);
  });
});

describe('SOCIAL-R003 — OAuthAuthorizationResult', () => {
  it('should have authorizationUrl and state', () => {
    const result: OAuthAuthorizationResult = {
      authorizationUrl: 'https://provider.com/oauth?state=abc123',
      state: 'abc123',
    };
    expect(result.authorizationUrl).toContain('oauth');
    expect(result.state).toBe('abc123');
  });
});

describe('SOCIAL-R004 — OAuthTokenResult', () => {
  it('should have accessToken, expiresAt, and userInfo', () => {
    const result: OAuthTokenResult = {
      accessToken: 'access-token-1',
      expiresAt: 999_999_999,
      userInfo: { providerId: 'google', providerUserId: 'gp-1', email: 'user@example.com' },
    };
    expect(result.accessToken).toBe('access-token-1');
    expect(result.expiresAt).toBe(999_999_999);
    expect(result.userInfo.email).toBe('user@example.com');
  });

  it('should allow optional refreshToken', () => {
    const result: OAuthTokenResult = {
      accessToken: 'token',
      expiresAt: 1_000_000,
      userInfo: { providerId: 'g', providerUserId: 'u', email: 'e@e.com' },
    };
    expect(result.refreshToken).toBeUndefined();
  });
});

describe('SOCIAL-R005 — OAuthUserInfo', () => {
  it('should have required fields and optional displayName/picture', () => {
    const info: OAuthUserInfo = {
      providerId: 'google',
      providerUserId: 'gp-123',
      email: 'user@example.com',
      displayName: 'User Name',
      picture: 'https://example.com/avatar.png',
    };
    expect(info.providerId).toBe('google');
    expect(info.providerUserId).toBe('gp-123');
    expect(info.email).toBe('user@example.com');
    expect(info.displayName).toBe('User Name');
    expect(info.picture).toBe('https://example.com/avatar.png');
  });

  it('should allow optional displayName and picture', () => {
    const info: OAuthUserInfo = {
      providerId: 'g', providerUserId: 'u', email: 'u@g.com',
    };
    expect(info.displayName).toBeUndefined();
    expect(info.picture).toBeUndefined();
  });
});

describe('SOCIAL-R006 — LinkedOAuthAccount', () => {
  it('should have provider and account fields', () => {
    const account: LinkedOAuthAccount = {
      providerId: 'google',
      providerUserId: 'gp-1',
      email: 'linked@example.com',
      displayName: 'Linked User',
      linkedAt: 1_500_000,
    };
    expect(account.providerId).toBe('google');
    expect(account.providerUserId).toBe('gp-1');
    expect(account.email).toBe('linked@example.com');
    expect(account.linkedAt).toBe(1_500_000);
  });
});

describe('SOCIAL-R007 — LoginPayload', () => {
  it('should have playerId and password', () => {
    const payload: LoginPayload = { playerId: 'player-1', password: 'secret' };
    expect(payload.playerId).toBe('player-1');
    expect(payload.password).toBe('secret');
  });
});

describe('SOCIAL-R008 — RegisterPayload, CredentialPayload, LoginHistoryEntry', () => {
  it('RegisterPayload should have playerId, password, and email', () => {
    const payload: RegisterPayload = { playerId: 'new-player', password: 'pass123', email: 'new@example.com' };
    expect(payload.playerId).toBe('new-player');
    expect(payload.email).toBe('new@example.com');
  });

  it('CredentialPayload should have playerId and passwordHash', () => {
    const cred: CredentialPayload = { playerId: 'p1', passwordHash: 'hash-abc' };
    expect(cred.passwordHash).toBe('hash-abc');
  });

  it('LoginHistoryEntry should have all required fields', () => {
    const entry: LoginHistoryEntry = {
      timestamp: 1_000_000,
      ipAddress: '10.0.0.1',
      userAgent: 'TestClient/1.0',
      success: true,
      deviceId: 'dev-1',
    };
    expect(entry.timestamp).toBe(1_000_000);
    expect(entry.success).toBe(true);
  });
});
