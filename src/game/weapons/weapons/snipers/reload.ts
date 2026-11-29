// GAME-WEAPONS-SNIPERS-R004

import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of a sniper reload operation */
export interface ReloadResult {
  success: boolean;
  roundsReloaded: number;
  remainingRounds: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for a sniper */
export function getReloadState(sniper: WeaponInstance): ReloadState {
  return {
    active: sniper.state === 'reloading',
    startTime: sniper.lastReloadTime,
    duration: sniper.definition.stats.reloadTime,
    interrupted: false,
    progress: sniper.state === 'reloading'
      ? (Date.now() - sniper.lastReloadTime) / sniper.definition.stats.reloadTime
      : 0,
    quickReload: sniper.currentMagazine > 0,
  };
}

/** Start a sniper reload */
export function startSniperReload(sniper: WeaponInstance): ReloadResult {
  if (sniper.state === 'reloading') {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: sniper.definition.stats.reloadTime,
      progress: getReloadState(sniper).progress,
      error: 'Already reloading',
    };
  }

  if (sniper.currentMagazine >= sniper.definition.stats.magazineCapacity) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: sniper.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Magazine is full',
    };
  }

  if (sniper.reserveAmmo <= 0) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: 0,
      progress: 0,
      error: 'No reserve ammo',
    };
  }

  const roundsToReload = Math.min(
    sniper.definition.stats.magazineCapacity - sniper.currentMagazine,
    sniper.reserveAmmo,
  );
  const reloadTime = sniper.definition.stats.reloadTime;

  sniper.state = 'reloading';
  sniper.lastReloadTime = Date.now();

  setTimeout(() => {
    sniper.currentMagazine += roundsToReload;
    sniper.reserveAmmo -= roundsToReload;
    sniper.state = 'idle';
    sniper.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    roundsReloaded: roundsToReload,
    remainingRounds: sniper.reserveAmmo - roundsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete sniper reload instantly */
export function completeSniperReload(sniper: WeaponInstance): ReloadResult {
  const result = startSniperReload(sniper);
  if (result.success) {
    sniper.currentMagazine = sniper.definition.stats.magazineCapacity;
    sniper.state = 'idle';
    sniper.lastReloadTime = 0;
    return { ...result, progress: 1 };
  }
  return result;
}
