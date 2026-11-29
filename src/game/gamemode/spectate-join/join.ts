// GAME-GAMEMODE-SPECTATE-JOIN-R001 — Spectator join functionality

import { type WorldPosition } from '../../types/mode';

export interface SpectatorPlayer {
  playerId: string;
  playerName: string;
  targetPlayerId?: string;
  position: WorldPosition;
  freeCamera: boolean;
  freeCameraAngle: { pitch: number; yaw: number };
}

export interface SpectateState {
  spectators: Map<string, SpectatorPlayer>;
  isSpectating: boolean;
}

const state: SpectateState = {
  spectators: new Map(),
  isSpectating: false,
};

/**
 * Join as spectator.
 * GAME-GAMEMODE-SPECTATE-JOIN-R001
 */
export function joinAsSpectator(playerId: string, playerName: string): boolean {
  if (state.spectators.has(playerId)) return false;

  state.spectators.set(playerId, {
    playerId,
    playerName,
    position: { x: 0, y: 50, z: 0 },
    freeCamera: false,
    freeCameraAngle: { pitch: 0, yaw: 0 },
  });
  state.isSpectating = true;
  return true;
}

/**
 * Leave spectator mode.
 */
export function leaveSpectator(playerId: string): boolean {
  return state.spectators.delete(playerId);
}

/**
 * Check if spectating.
 */
export function isSpectating(): boolean {
  return state.isSpectating;
}

/**
 * Get all spectators.
 */
export function getSpectators(): SpectatorPlayer[] {
  return Array.from(state.spectators.values());
}

/**
 * Reset spectate state (for testing).
 */
export function resetSpectate(): void {
  state.spectators.clear();
  state.isSpectating = false;
}
