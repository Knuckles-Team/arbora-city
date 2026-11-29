// <GAME-PLAYER-STATS-COMBAT-R001>-R001
// <GAME-PLAYER-STATS-COMBAT-R002>-R002
// <GAME-PLAYER-STATS-COMBAT-R003>-R003
// <GAME-PLAYER-STATS-COMBAT-R004>-R004
// <GAME-PLAYER-STATS-COMBAT-R005>-R005
// <GAME-PLAYER-STATS-COMBAT-R006>-R006

import { PlayerId } from './types.js';

interface CombatStats {
  kills: number;
  deaths: number;
  shotsFired: number;
  shotsHit: number;
  headshots: number;
  damageDealt: number;
}

const combatStats: Map<PlayerId, CombatStats> = new Map();

export function recordKill(playerId: PlayerId): void {
  const stats = getOrInit(playerId);
  stats.kills++;
}

export function recordDeath(playerId: PlayerId): void {
  const stats = getOrInit(playerId);
  stats.deaths++;
}

export function getKillCount(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  return stats?.kills ?? 0;
}

export function getDeathCount(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  return stats?.deaths ?? 0;
}

export function calculateKdRatio(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  if (!stats || stats.deaths === 0) return stats?.kills ?? 0;
  return stats.kills / stats.deaths;
}

export function recordShotFired(playerId: PlayerId): void {
  const stats = getOrInit(playerId);
  stats.shotsFired++;
}

export function recordShotHit(playerId: PlayerId): void {
  const stats = getOrInit(playerId);
  stats.shotsHit++;
}

export function getAccuracy(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  if (!stats || stats.shotsFired === 0) return 0;
  return Math.round((stats.shotsHit / stats.shotsFired) * 100);
}

export function recordHeadshot(playerId: PlayerId): void {
  const stats = getOrInit(playerId);
  stats.headshots++;
}

export function getHeadshotCount(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  return stats?.headshots ?? 0;
}

export function recordDamage(playerId: PlayerId, damage: number): void {
  const stats = getOrInit(playerId);
  stats.damageDealt += damage;
}

export function getDamageDealt(playerId: PlayerId): number {
  const stats = combatStats.get(playerId);
  return stats?.damageDealt ?? 0;
}

function getOrInit(playerId: PlayerId): CombatStats {
  if (!combatStats.has(playerId)) {
    combatStats.set(playerId, {
      kills: 0,
      deaths: 0,
      shotsFired: 0,
      shotsHit: 0,
      headshots: 0,
      damageDealt: 0,
    });
  }
  return combatStats.get(playerId)!;
}
