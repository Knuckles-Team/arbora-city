// GAME-WEAPONS-PISTOLS-R004

import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of a pistol reload operation */
export interface ReloadResult {
  success: boolean;
  roundsReloaded: number;
  remainingRounds: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for a pistol */
export function getReloadState(pistol: WeaponInstance): ReloadState {
  return {
    active: pistol.state === 'reloading',
    startTime: pistol.lastReloadTime,
    duration: pistol.definition.stats.reloadTime,
    interrupted: false,
    progress: pistol.state === 'reloading'
      ? (Date.now() - pistol.lastReloadTime) / pistol.definition.stats.reloadTime
      : 0,
    quickReload: pistol.currentMagazine > 0, // Quick reload if not empty
  };
}

/** Start a pistol reload */
export function startPistolReload(pistol: WeaponInstance): ReloadResult {
  // Already reloading
  if (pistol.state === 'reloading') {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: pistol.definition.stats.reloadTime,
      progress: getReloadState(pistol).progress,
      error: 'Already reloading',
    };
  }

  // Cannot reload if full or no reserve ammo
  if (pistol.currentMagazine >= pistol.definition.stats.magazineCapacity) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: pistol.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Magazine is full',
    };
  }

  if (pistol.reserveAmmo <= 0) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: 0,
      progress: 0,
      error: 'No reserve ammo',
    };
  }

  // Start reload
  const roundsToReload = Math.min(
    pistol.definition.stats.magazineCapacity - pistol.currentMagazine,
    pistol.reserveAmmo,
  );
  const reloadTime = pistol.definition.stats.reloadTime;

  pistol.state = 'reloading';
  pistol.lastReloadTime = Date.now();

  // Auto-complete reload after duration
  setTimeout(() => {
    pistol.currentMagazine += roundsToReload;
    pistol.reserveAmmo -= roundsToReload;
    pistol.state = 'idle';
    pistol.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    roundsReloaded: roundsToReload,
    remainingRounds: pistol.reserveAmmo - roundsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete a pistol reload instantly */
export function completePistolReload(pistol: WeaponInstance): ReloadResult {
  const result = startPistolReload(pistol);
  if (result.success) {
    // Complete immediately instead of waiting
    pistol.currentMagazine = pistol.definition.stats.magazineCapacity;
    pistol.state = 'idle';
    pistol.lastReloadTime = 0;
    return {
      ...result,
      progress: 1,
    };
  }
  return result;
}
