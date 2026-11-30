// GAME-MODES-CTF-R004 — Track a player carrying a flag and limit their movement

import { getCTFMatchState } from './start.ts';

export interface FlagCarryState {
  playerId: string;
  team: 'red' | 'blue';
  speedMultiplier: number;
  canShoot: boolean;
  canPickupOtherFlag: boolean;
}

/**
 * Get the flag carry state for a player.
 * GAME-MODES-CTF-R004
 */
export function getFlagCarryState(playerId: string): FlagCarryState | null {
  const state = getCTFMatchState();
  if (!state) return null;

  const player = state.players.get(playerId);
  if (!player || !player.flagCarrier) return null;

  // Determine which team's flag is being carried
  const team: 'red' | 'blue' = player.team === 'red' ? 'blue' : 'red';

  return {
    playerId,
    team,
    speedMultiplier: 0.75, // 25% speed reduction when carrying flag
    canShoot: false, // cannot shoot while carrying flag
    canPickupOtherFlag: true, // can pickup enemy flag to score
  };
}

/**
 * Check if a player's movement is restricted by flag carry.
 */
export function isMovementRestricted(playerId: string): boolean {
  const state = getCTFMatchState();
  if (!state) return false;

  const player = state.players.get(playerId);
  return player ? player.flagCarrier : false;
}

/**
 * Get the speed modifier for a flag carrier.
 */
export function getSpeedModifier(playerId: string): number {
  return isPlayerCarryingFlag(playerId) ? 0.75 : 1.0;
}

/**
 * Check if a player can perform actions while carrying flag.
 */
export function canPlayerAct(playerId: string): { canShoot: boolean; canPickup: boolean } {
  if (!isPlayerCarryingFlag(playerId)) {
    return { canShoot: true, canPickup: true };
  }
  return { canShoot: false, canPickup: true };
}

/**
 * Helper to check if player is carrying flag (from start module).
 */
function isPlayerCarryingFlag(playerId: string): boolean {
  const state = getCTFMatchState();
  if (!state) return false;

  const player = state.players.get(playerId);
  return player ? player.flagCarrier : false;
}
