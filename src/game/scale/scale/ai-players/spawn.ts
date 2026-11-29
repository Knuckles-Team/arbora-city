// spec: GAME-SCALE-AI-PLAYERS-R002
// AI player spawn — spawns an AI player at a location in the world.

import type { AiPlayerId, AiPlayerState, PlayerPosition } from '../types';
import { AiAction } from '../types';

export interface SpawnResult {
  aiPlayerId: AiPlayerId;
  position: PlayerPosition;
  spawned: boolean;
}

/** Spawns an AI player at a given world position. */
export function spawnAiPlayer(
  state: AiPlayerState,
  position: PlayerPosition,
): SpawnResult {
  state.position = { x: position.x, y: position.y, z: position.z };
  state.alive = true;
  state.currentAction = AiAction.IDLE;
  return {
    aiPlayerId: state.aiPlayerId,
    position: { ...position },
    spawned: true,
  };
}
