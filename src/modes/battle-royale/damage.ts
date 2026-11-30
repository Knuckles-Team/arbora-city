// GAME-MODES-BATTLE-ROYALE-R004 — Damage players outside the safe zone

import { WorldPosition } from '../../types/mode.js.ts';
import { isInsideZone } from './zone.ts';

interface PlayerDamageState {
  playerId: string;
  health: number;
  damagePerSecond: number;
}

const damageState: Map<string, PlayerDamageState> = new Map();

/**
 * Register a player for zone damage tracking.
 */
export function registerPlayer(playerId: string): void {
  if (!damageState.has(playerId)) {
    damageState.set(playerId, { playerId, health: 100, damagePerSecond: 5 });
  }
}

/**
 * Apply zone damage to a player standing outside the safe zone.
 * GAME-MODES-BATTLE-ROYALE-R004
 */
export function applyZoneDamage(playerId: string, position: WorldPosition, deltaSeconds: number): number {
  if (isInsideZone(position)) {
    return 0;
  }

  const player = damageState.get(playerId);
  if (!player) return 0;

  const damage = player.damagePerSecond * deltaSeconds;
  player.health -= damage;

  if (player.health <= 0) {
    player.health = 0;
  }

  return damage;
}

/**
 * Get a player's current health (affected by zone damage).
 */
export function getPlayerHealth(playerId: string): number {
  return damageState.get(playerId)?.health ?? 100;
}

/**
 * Check if a player is in the safe zone.
 */
export function isInSafeZone(position: WorldPosition): boolean {
  return isInsideZone(position);
}

/**
 * Get all players taking zone damage.
 */
export function getPlayersInZone(): string[] {
  const result: string[] = [];
  for (const [id] of damageState) {
    result.push(id);
  }
  return result;
}

/**
 * Reset a player's health (for testing or healing).
 */
export function resetPlayerHealth(playerId: string): void {
  const player = damageState.get(playerId);
  if (player) {
    player.health = 100;
  }
}

/**
 * Clear all damage state (for testing).
 */
export function clearDamageState(): void {
  damageState.clear();
}
