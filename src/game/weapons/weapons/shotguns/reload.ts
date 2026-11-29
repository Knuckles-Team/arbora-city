// GAME-WEAPONS-SHOTGUNS-R004

import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of a shotgun reload operation */
export interface ReloadResult {
  success: boolean;
  shellsReloaded: number;
  remainingShells: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for a shotgun */
export function getReloadState(shotgun: WeaponInstance): ReloadState {
  return {
    active: shotgun.state === 'reloading',
    startTime: shotgun.lastReloadTime,
    duration: shotgun.definition.stats.reloadTime,
    interrupted: false,
    progress: shotgun.state === 'reloading'
      ? (Date.now() - shotgun.lastReloadTime) / shotgun.definition.stats.reloadTime
      : 0,
    quickReload: shotgun.currentMagazine > 0,
  };
}

/** Start a shotgun reload */
export function startShotgunReload(shotgun: WeaponInstance): ReloadResult {
  if (shotgun.state === 'reloading') {
    return {
      success: false,
      shellsReloaded: 0,
      remainingShells: 0,
      reloadTimeMs: shotgun.definition.stats.reloadTime,
      progress: getReloadState(shotgun).progress,
      error: 'Already reloading',
    };
  }

  if (shotgun.currentMagazine >= shotgun.definition.stats.magazineCapacity) {
    return {
      success: false,
      shellsReloaded: 0,
      remainingShells: shotgun.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Magazine is full',
    };
  }

  if (shotgun.reserveAmmo <= 0) {
    return {
      success: false,
      shellsReloaded: 0,
      remainingShells: 0,
      reloadTimeMs: 0,
      progress: 0,
      error: 'No reserve ammo',
    };
  }

  const shellsToReload = Math.min(
    shotgun.definition.stats.magazineCapacity - shotgun.currentMagazine,
    shotgun.reserveAmmo,
  );
  const reloadTime = shotgun.definition.stats.reloadTime;

  shotgun.state = 'reloading';
  shotgun.lastReloadTime = Date.now();

  setTimeout(() => {
    shotgun.currentMagazine += shellsToReload;
    shotgun.reserveAmmo -= shellsToReload;
    shotgun.state = 'idle';
    shotgun.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    shellsReloaded: shellsToReload,
    remainingShells: shotgun.reserveAmmo - shellsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete shotgun reload instantly */
export function completeShotgunReload(shotgun: WeaponInstance): ReloadResult {
  const result = startShotgunReload(shotgun);
  if (result.success) {
    shotgun.currentMagazine = shotgun.definition.stats.magazineCapacity;
    shotgun.state = 'idle';
    shotgun.lastReloadTime = 0;
    return { ...result, progress: 1 };
  }
  return result;
}
