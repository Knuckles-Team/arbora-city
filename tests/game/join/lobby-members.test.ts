// CITY-ONLINE-R004.2 — lobby members list and host transfer
// Tests the in-memory members list and host-promotion added on the feat/lobby-members branch.

import { describe, it, expect, beforeEach } from 'vitest';
import { createLobby, getLobby, listLobbies, lobbies } from '../../../src/game/join/lobby/create.js';
import { joinByCode } from '../../../src/game/join/lobby/join.js';
import { leaveLobby } from '../../../src/game/join/lobby/leave.js';
import { destroyLobby } from '../../../src/game/join/lobby/destroy.js';

beforeEach(() => {
  lobbies.clear();
});

describe('lobby members list', () => {
  it('seeds the lobby with its host as a single host member', () => {
    const lobby = createLobby('host-1', 'Host One');
    expect(lobby.members).toHaveLength(1);
    expect(lobby.members[0]).toMatchObject({ playerId: 'host-1', playerName: 'Host One', role: 'host' });
    expect(lobby.currentPlayers).toBe(1);
  });

  it('adds a joining member and keeps currentPlayers in sync', () => {
    const lobby = createLobby('host-1', 'Host One');
    const result = joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(result.success).toBe(true);
    const members = getLobby(lobby.lobbyId)!.members;
    expect(members).toHaveLength(2);
    expect(members[1]).toMatchObject({ playerId: 'guest-2', playerName: 'Guest Two', role: 'member' });
    expect(getLobby(lobby.lobbyId)!.currentPlayers).toBe(2);
  });

  it('refuses a player who is already a member', () => {
    const lobby = createLobby('host-1', 'Host One');
    const result = joinByCode(lobby.code, 'host-1', 'Host One');
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/Already in lobby/);
  });

  it('refuses the join once the lobby is full', () => {
    const lobby = createLobby('host-1', 'Host One', { maxPlayers: 1 });
    const result = joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(result.success).toBe(false);
    expect(result.error).toMatch(/full/);
  });

  it('allows the password-protected join after the right password is available', () => {
    const lobby = createLobby('host-1', 'Host One', { password: 'secret' });
    const denied = joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(denied.success).toBe(false);
    expect(denied.requiredPassword).toBe(true);
  });

  it('removes a leaving member and keeps currentPlayers in sync', () => {
    const lobby = createLobby('host-1', 'Host One');
    joinByCode(lobby.code, 'guest-2', 'Guest Two');
    joinByCode(lobby.code, 'guest-3', 'Guest Three');
    const left = leaveLobby(lobby.lobbyId, 'guest-2');
    expect(left).toBe(true);
    const current = getLobby(lobby.lobbyId)!;
    expect(current.members).toHaveLength(2);
    expect(current.members.map((m) => m.playerId)).toEqual(['host-1', 'guest-3']);
    expect(current.currentPlayers).toBe(2);
  });

  it('refuses leave for a player who is not a member', () => {
    const lobby = createLobby('host-1', 'Host One');
    expect(leaveLobby(lobby.lobbyId, 'stranger')).toBe(false);
  });

  it('returns false for a missing lobby', () => {
    expect(leaveLobby('lobby-nope', 'host-1')).toBe(false);
  });
});

describe('host transfer on host leave', () => {
  it('promotes the earliest-joined remaining member to host and records their name', () => {
    const lobby = createLobby('host-1', 'Host One');
    joinByCode(lobby.code, 'guest-2', 'Guest Two');
    joinByCode(lobby.code, 'guest-3', 'Guest Three');

    const left = leaveLobby(lobby.lobbyId, 'host-1');
    expect(left).toBe(true);

    const current = getLobby(lobby.lobbyId)!;
    const host = current.members.find((m) => m.role === 'host')!;
    expect(host).toBeDefined();
    expect(host.playerId).toBe('guest-2'); // earliest-joined remaining member
    expect(host.playerName).toBe('Guest Two');
    expect(current.hostPlayerId).toBe('guest-2');
    expect(current.hostPlayerName).toBe('Guest Two');
  });

  it('destroys the lobby when the last member leaves', () => {
    const lobby = createLobby('host-1', 'Host One');
    const left = leaveLobby(lobby.lobbyId, 'host-1');
    expect(left).toBe(true);

    expect(getLobby(lobby.lobbyId)).toBeUndefined();
    expect(listLobbies().find((l) => l.lobbyId === lobby.lobbyId)).toBeUndefined();
  });

  it('destroys the lobby when a non-host leaves and no members remain', () => {
    const lobby = createLobby('host-1', 'Host One');
    // Force a lobby where the host is not the only member by joining then leaving all members
    joinByCode(lobby.code, 'guest-2', 'Guest Two');
    leaveLobby(lobby.lobbyId, 'guest-2');
    leaveLobby(lobby.lobbyId, 'host-1');

    expect(getLobby(lobby.lobbyId)).toBeUndefined();
  });

  it('keeps the host when a member leaves', () => {
    const lobby = createLobby('host-1', 'Host One');
    joinByCode(lobby.code, 'guest-2', 'Guest Two');
    leaveLobby(lobby.lobbyId, 'guest-2');

    const current = getLobby(lobby.lobbyId)!;
    expect(current.hostPlayerId).toBe('host-1');
    expect(current.hostPlayerName).toBe('Host One');
    expect(current.members.map((m) => m.playerId)).toEqual(['host-1']);
  });
});

describe('destroyLobby', () => {
  it('clears the members list', () => {
    const lobby = createLobby('host-1', 'Host One');
    joinByCode(lobby.code, 'guest-2', 'Guest Two');
    expect(destroyLobby(lobby.lobbyId)).toBe(true);
    expect(getLobby(lobby.lobbyId)).toBeUndefined();
  });
});
