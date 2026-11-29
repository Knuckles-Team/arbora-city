// GAME-WEAPONS-KILL-COUNT-R001
// GAME-WEAPONS-KILL-COUNT-R002
// GAME-WEAPONS-KILL-COUNT-R003

import type { KillCountState } from '../types.js';

/** Kill count state per player */
interface PlayerKillCount {
  playerId: string;
  totalKills: number;
  weaponKills: Map<string, number>;
  headshotKills: number;
  meleeKills: number;
  explosiveKills: number;
  lastKillAt: number;
}

const playerKillCounts: Map<string, PlayerKillCount> = new Map();

/**
 * Increments the kill counter for a weapon.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID used for the kill
 * @param killType - Type of kill for categorization
 * @returns The new kill count for this weapon
 */
export function incrementKillCount(
  playerId: string,
  weaponId: string,
  killType: 'normal' | 'headshot' | 'melee' | 'explosive' = 'normal',
): number {
  let entry = playerKillCounts.get(playerId);
  if (!entry) {
    entry = {
      playerId,
      totalKills: 0,
      weaponKills: new Map(),
      headshotKills: 0,
      meleeKills: 0,
      explosiveKills: 0,
      lastKillAt: 0,
    };
    playerKillCounts.set(playerId, entry);
  }

  entry.totalKills++;
  entry.lastKillAt = Date.now();

  // Update weapon kills
  const currentWeaponKills = entry.weaponKills.get(weaponId) ?? 0;
  entry.weaponKills.set(weaponId, currentWeaponKills + 1);

  // Categorize
  if (killType === 'headshot') entry.headshotKills++;
  if (killType === 'melee') entry.meleeKills++;
  if (killType === 'explosive') entry.explosiveKills++;

  return entry.weaponKills.get(weaponId) ?? 0;
}

/**
 * Stores kill statistics for a weapon.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID
 * @returns Kill stats for the weapon
 */
export function storeKillStats(
  playerId: string,
  weaponId: string,
): { kills: number; totalKills: number; headshotKills: number } {
  const entry = playerKillCounts.get(playerId);
  if (!entry) {
    return { kills: 0, totalKills: 0, headshotKills: 0 };
  }
  return {
    kills: entry.weaponKills.get(weaponId) ?? 0,
    totalKills: entry.totalKills,
    headshotKills: entry.headshotKills,
  };
}

/**
 * Gets the kill count for a specific weapon.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID
 * @returns Kill count for the weapon
 */
export function getKillCount(playerId: string, weaponId: string): number {
  const entry = playerKillCounts.get(playerId);
  if (!entry) return 0;
  return entry.weaponKills.get(weaponId) ?? 0;
}

/**
 * Displays the kill count on HUD.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID
 * @returns Display string
 */
export function displayKillCount(playerId: string, weaponId: string): string {
  const count = getKillCount(playerId, weaponId);
  return `${weaponId}: ${count}`;
}

/**
 * Gets complete kill statistics for a player.
 */
export function getKillStats(playerId: string): {
  totalKills: number;
  weaponKills: Map<string, number>;
  headshotKills: number;
  meleeKills: number;
  explosiveKills: number;
} {
  const entry = playerKillCounts.get(playerId);
  if (!entry) {
    return {
      totalKills: 0,
      weaponKills: new Map(),
      headshotKills: 0,
      meleeKills: 0,
      explosiveKills: 0,
    };
  }
  return {
    totalKills: entry.totalKills,
    weaponKills: new Map(entry.weaponKills),
    headshotKills: entry.headshotKills,
    meleeKills: entry.meleeKills,
    explosiveKills: entry.explosiveKills,
  };
}
