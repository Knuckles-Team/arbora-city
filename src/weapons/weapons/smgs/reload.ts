// GAME-WEAPONS-SMGS-R004

import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of an SMG reload operation */
export interface ReloadResult {
  success: boolean;
  roundsReloaded: number;
  remainingRounds: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for an SMG */
export function getReloadState(smg: WeaponInstance): ReloadState {
  return {
    active: smg.state === 'reloading',
    startTime: smg.lastReloadTime,
    duration: smg.definition.stats.reloadTime,
    interrupted: false,
    progress: smg.state === 'reloading'
      ? (Date.now() - smg.lastReloadTime) / smg.definition.stats.reloadTime
      : 0,
    quickReload: smg.currentMagazine > 0,
  };
}

/** Start an SMG reload */
export function startSmgReload(smg: WeaponInstance): ReloadResult {
  if (smg.state === 'reloading') {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: 0,
      reloadTimeMs: smg.definition.stats.reloadTime,
      progress: getReloadState(smg).progress,
      error: 'Already reloading',
    };
  }

  if (smg.currentMagazine >= smg.definition.stats.magazineCapacity) {
    return {
      success: false,
      roundsReloaded: 0,
      remainingRounds: smg.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Magazine is full',
    };
  }

  if (smg.reserveAmmo <= 0) {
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
    smg.definition.stats.magazineCapacity - smg.currentMagazine,
    smg.reserveAmmo,
  );
  const reloadTime = smg.definition.stats.reloadTime;

  smg.state = 'reloading';
  smg.lastReloadTime = Date.now();

  setTimeout(() => {
    smg.currentMagazine += roundsToReload;
    smg.reserveAmmo -= roundsToReload;
    smg.state = 'idle';
    smg.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    roundsReloaded: roundsToReload,
    remainingRounds: smg.reserveAmmo - roundsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete SMG reload instantly */
export function completeSmgReload(smg: WeaponInstance): ReloadResult {
  const result = startSmgReload(smg);
  if (result.success) {
    smg.currentMagazine = smg.definition.stats.magazineCapacity;
    smg.state = 'idle';
    smg.lastReloadTime = 0;
    return { ...result, progress: 1 };
  }
  return result;
}
