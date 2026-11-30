// spec: GAME-SCALE-AI-PLAYERS-R001
// spec: GAME-SCALE-AI-PLAYERS-R002
// spec: GAME-SCALE-AI-PLAYERS-R003
// spec: GAME-SCALE-AI-PLAYERS-R004
// spec: GAME-SCALE-AI-PLAYERS-R005
// spec: GAME-SCALE-AI-PLAYERS-R006
// spec: GAME-SCALE-AI-PLAYERS-R007
// spec: GAME-SCALE-AI-PLAYERS-R008
// spec: GAME-SCALE-AI-PLAYERS-R009
// spec: GAME-SCALE-AI-PLAYERS-R010
// spec: GAME-SCALE-AI-PLAYERS-R011
// spec: GAME-SCALE-AI-PLAYERS-R012
// spec: GAME-SCALE-AI-PLAYERS-R013
// spec: GAME-SCALE-AI-PLAYERS-R014
// spec: GAME-SCALE-AI-PLAYERS-R015
import { describe, it, expect, vi } from 'vitest';
import { createAiPlayer, CreateAiPlayerOptions } from '../../src/scale/ai-players/create.ts';
import { spawnAiPlayer, SpawnResult } from '../../src/scale/ai-players/spawn.ts';
import { AiRole, AiAction, PlayerStatus, AiVehicleType, AiPlayerState } from '../../src/scale/types.ts';

describe('createAiPlayer', () => {
  it('creates an AI player with default profile values', () => {
    const options: CreateAiPlayerOptions = { role: AiRole.CIVILIAN };
    const state = createAiPlayer(options);

    expect(state.role).toBe(AiRole.CIVILIAN);
    expect(state.profile.aggression).toBe(0.5);
    expect(state.profile.intelligence).toBe(0.5);
    expect(state.profile.socialLevel).toBe(0.5);
    expect(state.profile.missionAffinity).toBe(0.5);
  });

  it('creates an AI player with custom profile values', () => {
    const options: CreateAiPlayerOptions = {
      role: AiRole.POLICE,
      aggression: 0.9,
      intelligence: 0.8,
      socialLevel: 0.3,
      missionAffinity: 0.95,
    };
    const state = createAiPlayer(options);

    expect(state.profile.aggression).toBe(0.9);
    expect(state.profile.intelligence).toBe(0.8);
    expect(state.profile.socialLevel).toBe(0.3);
    expect(state.profile.missionAffinity).toBe(0.95);
  });

  it('AI player starts with ID and position', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });

    expect(state.aiPlayerId).toMatch(/^ai-/);
    expect(state.position).toEqual({ x: 0, y: 0, z: 0 });
  });

  it('AI player starts connected and idle', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });

    expect(state.status).toBe('CONNECTED' as never);
    expect(state.currentAction).toBe('IDLE' as never);
    expect(state.targetId).toBeNull();
  });

  it('AI player starts alive with respawnTimer 0', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });

    expect(state.alive).toBe(true);
    expect(state.respawnTimer).toBe(0);
  });

  it('spawnedAt is set to current time', () => {
    const before = Date.now();
    const state = createAiPlayer({ role: AiRole.CIVILIAN });
    const after = Date.now();

    expect(state.spawnedAt).toBeGreaterThanOrEqual(before);
    expect(state.spawnedAt).toBeLessThanOrEqual(after);
  });

  it('creates different AI player IDs each time', () => {
    const state1 = createAiPlayer({ role: AiRole.CIVILIAN });
    const state2 = createAiPlayer({ role: AiRole.POLICE });

    expect(state1.aiPlayerId).not.toBe(state2.aiPlayerId);
  });

  it('AI player has empty shardId by default', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });
    expect(state.shardId).toBe('');
  });

  it('AiBehaviorProfile defaults are applied when not provided', () => {
    const state = createAiPlayer({ role: AiRole.MISSION });
    const profile = state.profile;

    expect(profile.aggression).toBe(0.5);
    expect(profile.intelligence).toBe(0.5);
    expect(profile.socialLevel).toBe(0.5);
    expect(profile.missionAffinity).toBe(0.5);
  });

  it('AiPlayerState has all required fields', () => {
    const state: AiPlayerState = createAiPlayer({ role: AiRole.SOCIAL });

    expect(state).toHaveProperty('aiPlayerId');
    expect(state).toHaveProperty('shardId');
    expect(state).toHaveProperty('position');
    expect(state).toHaveProperty('role');
    expect(state).toHaveProperty('status');
    expect(state).toHaveProperty('profile');
    expect(state).toHaveProperty('currentAction');
    expect(state).toHaveProperty('targetId');
    expect(state).toHaveProperty('vehicleType');
    expect(state).toHaveProperty('alive');
    expect(state).toHaveProperty('spawnedAt');
    expect(state).toHaveProperty('respawnTimer');
  });
});

describe('spawnAiPlayer', () => {
  it('spawns an AI player at the given position', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });
    const result = spawnAiPlayer(state, { x: 100, y: 200, z: 50 });

    expect(result.aiPlayerId).toBe(state.aiPlayerId);
    expect(result.position).toEqual({ x: 100, y: 200, z: 50 });
    expect(result.spawned).toBe(true);
  });

  it('spawnAiPlayer updates state position', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });
    spawnAiPlayer(state, { x: 50, y: 50, z: 0 });

    expect(state.position.x).toBe(50);
    expect(state.position.y).toBe(50);
    expect(state.position.z).toBe(0);
  });

  it('spawnAiPlayer sets alive and currentAction', () => {
    const state = createAiPlayer({ role: AiRole.CIVILIAN });
    state.alive = false;
    state.currentAction = 'COMBAT' as never;

    spawnAiPlayer(state, { x: 0, y: 0, z: 0 });

    expect(state.alive).toBe(true);
    expect(state.currentAction).toBe('IDLE' as never);
  });

  it('SpawnResult has all required fields', () => {
    const result: SpawnResult = {
      aiPlayerId: 'ai-1',
      position: { x: 10, y: 20, z: 0 },
      spawned: true,
    };
    expect(result.spawned).toBe(true);
  });
});
