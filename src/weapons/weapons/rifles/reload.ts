// GAME-WEAPONS-RIFLES-R004

import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of a rifle reload operation */
export interface ReloadResult {
  success: boolean;
  roundsReloaded: number;
  remainingRounds: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for a rifle */
export function getReloadState(rifle: WeaponInstance): ReloadState {
  return {
    active: rifle.state === 'reloading',
    startTime: rifle.lastReloadTime,
    duration: rifle.definition.stats.reloadTime,
    interrupted: false,
    progress: rifle.state === 'reloading'
      ? (Date.now() - rifle.lastReloadTime) / rifle.definition.stats.reloadTime
      : 0,
    quickReload: rifle.currentMagazine > 0,
  };
}

/** Start a rifle reload */
export function startRifleReload(rifle: WeaponInstance): ReloadResult {
  if (rifle.state === 'reloading') {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: rifle.definition.stats.reloadTime,
      progress: getReloadState(rifle).progress,
      error: 'Already reloading',
    };
  }

  if (rifle.currentMagazine >= rifle.definition.stats.magazineCapacity) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: rifle.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Magazine is full',
    };
  }

  if (rifle.reserveAmmo <= 0) {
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
    rifle.definition.stats.magazineCapacity - rifle.currentMagazine,
    rifle.reserveAmmo,
  );
  const reloadTime = rifle.definition.stats.reloadTime;

  rifle.state = 'reloading';
  rifle.lastReloadTime = Date.now();

  setTimeout(() => {
    rifle.currentMagazine += roundsToReload;
    rifle.reserveAmmo -= roundsToReload;
    rifle.state = 'idle';
    rifle.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    roundsReloaded: roundsToReload,
    remainingRounds: rifle.reserveAmmo - roundsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete rifle reload instantly */
export function completeRifleReload(rifle: WeaponInstance): ReloadResult {
  const result = startRifleReload(rifle);
  if (result.success) {
    rifle.currentMagazine = rifle.definition.stats.magazineCapacity;
    rifle.state = 'idle';
    rifle.lastReloadTime = 0;
    return { ...result, progress: 1 };
  }
  return result;
}
