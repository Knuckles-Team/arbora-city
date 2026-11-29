// GAME-WEAPONS-KILL-XP-R001
// GAME-WEAPONS-KILL-XP-R002
// GAME-WEAPONS-KILL-XP-R003

import type { KillXpState } from '../types.js';

/** XP values per weapon type */
const XP_PER_KILL: Record<string, number> = {
  pistol: 10,
  rifle: 15,
  shotgun: 12,
  smg: 12,
  sniper: 20,
  bow: 18,
  melee: 8,
  explosive: 25,
  turret: 15,
};

/** XP thresholds per level: [level1, level2, level3, ...] */
const LEVEL_THRESHOLDS = [0, 100, 250, 500, 850, 1300, 1850, 2500, 3250, 4100, 5000];

/** Kill XP state per player */
interface PlayerKillXp {
  state: KillXpState;
}

const killXpStates: Map<string, PlayerKillXp> = new Map();

/**
 * Awards XP for a weapon kill.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID used
 * @returns XP awarded
 */
export function awardKillXp(playerId: string, weaponId: string): number {
  let entry = killXpStates.get(playerId);
  if (!entry) {
    entry = {
      state: {
        weaponXp: new Map(),
        totalXp: 0,
        weaponLevels: new Map(),
        xpPerKill: new Map(),
        levelThresholds: [...LEVEL_THRESHOLDS],
        lastAwardAt: 0,
      },
    };
    killXpStates.set(playerId, entry);
  }

  const xpKey = weaponId.replace(/-.*$/, ''); // strip suffix for weapon type lookup
  const weaponType = xpKey.split('-')[0] ?? 'pistol';
  const xpAwarded = XP_PER_KILL[weaponType] ?? XP_PER_KILL.pistol;

  // Update weapon XP
  const currentWeaponXp = entry.state.weaponXp.get(weaponId) ?? 0;
  entry.state.weaponXp.set(weaponId, currentWeaponXp + xpAwarded);

  // Update total XP
  entry.state.totalXp += xpAwarded;

  // Update level
  updateWeaponLevel(entry.state, weaponId);

  entry.state.lastAwardAt = Date.now();

  return xpAwarded;
}

/**
 * Displays XP gain notification.
 * @param weaponId - The weapon ID
 * @param xpAwarded - XP amount awarded
 * @returns Display message
 */
export function displayXpGain(weaponId: string, xpAwarded: number): string {
  return `+${xpAwarded} XP (${weaponId})`;
}

/**
 * Accumulates XP toward weapon progression.
 * @param playerId - The player ID
 * @param weaponId - The weapon ID
 * @param amount - XP amount to add
 * @returns New weapon level
 */
export function accumulateWeaponXp(
  playerId: string,
  weaponId: string,
  amount: number,
): number {
  const entry = killXpStates.get(playerId);
  if (!entry) return 1;

  const current = entry.state.weaponXp.get(weaponId) ?? 0;
  entry.state.weaponXp.set(weaponId, current + amount);

  updateWeaponLevel(entry.state, weaponId);

  return getWeaponLevel(playerId, weaponId);
}

/**
 * Gets the current XP for a weapon.
 */
export function getWeaponXp(playerId: string, weaponId: string): number {
  const entry = killXpStates.get(playerId);
  if (!entry) return 0;
  return entry.state.weaponXp.get(weaponId) ?? 0;
}

/**
 * Gets the current level of a weapon.
 */
export function getWeaponLevel(playerId: string, weaponId: string): number {
  const entry = killXpStates.get(playerId);
  if (!entry) return 0;

  const weaponXp = entry.state.weaponXp.get(weaponId) ?? 0;
  let level = 0;
  for (let i = 0; i < entry.state.levelThresholds.length; i++) {
    if (weaponXp >= entry.state.levelThresholds[i]) {
      level = i;
    } else {
      break;
    }
  }
  return level;
}

/**
 * Gets total XP for a player.
 */
export function getTotalXp(playerId: string): number {
  const entry = killXpStates.get(playerId);
  if (!entry) return 0;
  return entry.state.totalXp;
}

/**
 * Gets XP needed for the next weapon level.
 */
export function getXpToNextLevel(playerId: string, weaponId: string): number {
  const entry = killXpStates.get(playerId);
  if (!entry) return 100;

  const currentLevel = getWeaponLevel(playerId, weaponId);
  if (currentLevel >= entry.state.levelThresholds.length - 1) return 0;

  const nextThreshold = entry.state.levelThresholds[currentLevel + 1];
  const currentXp = entry.state.weaponXp.get(weaponId) ?? 0;

  return Math.max(0, nextThreshold - currentXp);
}

/**
 * Updates weapon level based on accumulated XP.
 */
function updateWeaponLevel(state: KillXpState, weaponId: string): void {
  const weaponXp = state.weaponXp.get(weaponId) ?? 0;
  let level = 0;
  for (let i = 0; i < state.levelThresholds.length; i++) {
    if (weaponXp >= state.levelThresholds[i]) {
      level = i;
    } else {
      break;
    }
  }
  state.weaponLevels.set(weaponId, level);
}
