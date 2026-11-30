// <SPEC-ID>-R001
// spec: GAME-SCALE-AI-PLAYERS-R001
// AI player creation — creates an AI player with a behavior profile.

import type { AiPlayerId, AiRole, AiBehaviorProfile, AiPlayerState } from '../types.ts';

export interface CreateAiPlayerOptions {
  role: AiRole;
  aggression?: number;
  intelligence?: number;
  socialLevel?: number;
  missionAffinity?: number;
}

/** Creates a new AI player instance. */
export function createAiPlayer(options: CreateAiPlayerOptions): AiPlayerState {
  const profile: AiBehaviorProfile = {
    aggression: options.aggression ?? 0.5,
    intelligence: options.intelligence ?? 0.5,
    role: options.role,
    preferredVehicle: 'NONE' as never,
    socialLevel: options.socialLevel ?? 0.5,
    missionAffinity: options.missionAffinity ?? 0.5,
  };

  const state: AiPlayerState = {
    aiPlayerId: `ai-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    shardId: '',
    position: { x: 0, y: 0, z: 0 },
    role: options.role,
    status: 'CONNECTED' as never,
    profile,
    currentAction: 'IDLE' as never,
    targetId: null,
    vehicleType: 'NONE' as never,
    alive: true,
    spawnedAt: Date.now(),
    respawnTimer: 0,
  };

  return state;
}
