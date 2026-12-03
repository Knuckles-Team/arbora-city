// CITY-ONLINE-R004.2 — lobby password flow, link join and code validation

import { describe, it, expect, beforeEach } from 'vitest';
import { createLobby, getLobby, lobbies } from '../../../src/game/join/lobby/create.js';
import { joinByCode, joinByLink } from '../../../src/game/join/lobby/join.js';
import { destroyLobby } from '../../../src/game/join/lobby/destroy.js';
import { verifyLobbyPassword, setLobbyPassword, removeLobbyPassword } from '../../../src/game/join/lobby/password.js';
import { validateLobbyCode } from '../../../src/game/join/lobby/share.js';

beforeEach(() => {
  lobbies.clear();
});

describe('validateLobbyCode', () => {
  it('accepts 6-character codes that contain Q and S', () => {
    expect(validateLobbyCode('QZZZZS')).toBe(true);
    expect(validateLobbyCode('QQQQQQ')).toBe(true);
    expect(validateLobbyCode('AASSSS')).toBe(true);
  });

  it('rejects codes containing ambiguous characters', () => {
    expect(validateLobbyCode('IIILLI')).toBe(false);
    expect(validateLobbyCode('OOOOOO')).toBe(false);
    expect(validateLobbyCode('000000')).toBe(false);
    expect(validateLobbyCode('111111')).toBe(false);
  });

  it('rejects short and long codes', () => {
    expect(validateLobbyCode('ABC12')).toBe(false);
    expect(validateLobbyCode('ABCQQ26')).toBe(false);
  });
});

describe('password flow', () => {
  it('refuses a join with no password and marks the lobby password-required', () => {
    const lobby = createLobby('host-1', 'Host One', { password: 'secret' });
    expect(lobby.passwordRequired).toBe(true);
    const denied = joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(denied.success).toBe(false);
    expect(denied.requiredPassword).toBe(true);
  });

  it('refuses a wrong password and accepts the stored one', () => {
    const lobby = createLobby('host-1', 'Host One', { password: 'secret' });
    expect(joinByCode(lobby.code, 'guest-2', 'Guest Two', 'wrong').success).toBe(false);
    const result = joinByCode(lobby.code, 'guest-2', 'Guest Two', 'secret');
    expect(result.success).toBe(true);
    expect(getLobby(lobby.lobbyId)!.members.map((m) => m.playerId)).toContain('guest-2');
  });

  it('setLobbyPassword rejects the old password and accepts the new one', () => {
    const lobby = createLobby('host-1', 'Host One');
    setLobbyPassword(lobby.lobbyId, 'first');
    expect(verifyLobbyPassword(lobby.lobbyId, 'first')).toBe(true);
    setLobbyPassword(lobby.lobbyId, 'second');
    expect(verifyLobbyPassword(lobby.lobbyId, 'first')).toBe(false);
    expect(verifyLobbyPassword(lobby.lobbyId, 'second')).toBe(true);
  });

  it('removeLobbyPassword unprotects the lobby', () => {
    const lobby = createLobby('host-1', 'Host One', { password: 'secret' });
    removeLobbyPassword(lobby.lobbyId);
    expect(verifyLobbyPassword(lobby.lobbyId, 'secret')).toBe(false);
    expect(getLobby(lobby.lobbyId)!.passwordRequired).toBe(false);
    const result = joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(result.success).toBe(true);
  });

  it('destroyLobby clears the stored password', () => {
    const lobby = createLobby('host-1', 'Host One', { password: 'secret' });
    expect(verifyLobbyPassword(lobby.lobbyId, 'secret')).toBe(true);
    destroyLobby(lobby.lobbyId);
    expect(verifyLobbyPassword(lobby.lobbyId, 'secret')).toBe(false);
  });
});

describe('joinByLink', () => {
  it('joins through a link that pairs the lobby id with the code', () => {
    const lobby = createLobby('host-1', 'Host One');
    const result = joinByLink(lobby.link, 'guest-2', 'Guest Two');
    expect(result.success).toBe(true);
    expect(result.lobby!.members.map((m) => m.playerId)).toContain('guest-2');
  });

  it('refuses a link whose lobby id does not match the code', () => {
    const lobby = createLobby('host-1', 'Host One');
    const tampered = `game://join/lobby-tampered?code=${lobby.code}`;
    const result = joinByLink(tampered, 'guest-2', 'Guest Two');
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/mismatch/);
    expect(getLobby(lobby.lobbyId)!.members.map((m) => m.playerId)).not.toContain('guest-2');
  });

  it('refuses a malformed link', () => {
    expect(joinByLink('not-a-link', 'guest-2', 'Guest Two').success).toBe(false);
  });

  it('refuses a link whose code matches no lobby', () => {
    expect(joinByLink('game://join/lobby-1?code=ZZZZZZ', 'guest-2', 'Guest Two').success).toBe(false);
  });
});
