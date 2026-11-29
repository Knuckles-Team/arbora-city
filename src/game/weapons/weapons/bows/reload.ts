// GAME-WEAPONS-BOWS-R004
import type { WeaponInstance, ReloadState } from '../types.js';

/** Result of a bow reload operation */
export interface ReloadResult {
  success: boolean;
  boltsReloaded: number;
  remainingBolts: number;
  reloadTimeMs: number;
  progress: number;
  error?: string;
}

/** Get the current reload state for a bow */
export function getReloadState(bow: WeaponInstance): ReloadState {
  return {
    active: bow.state === 'reloading',
    startTime: bow.lastReloadTime,
    duration: bow.definition.stats.reloadTime,
    interrupted: false,
    progress: bow.state === 'reloading'
      ? (Date.now() - bow.lastReloadTime) / bow.definition.stats.reloadTime
      : 0,
    quickReload: bow.currentMagazine > 0,
  };
}

/** Start a bow reload (draw new arrows from quiver) */
export function startBowReload(bow: WeaponInstance): ReloadResult {
  if (bow.state === 'reloading') {
    return {
      success: false,
      boltsReloaded: 0,
      remainingBolts: 0,
      reloadTimeMs: bow.definition.stats.reloadTime,
      progress: getReloadState(bow).progress,
      error: 'Already reloading',
    };
  }

  if (bow.currentMagazine >= bow.definition.stats.magazineCapacity) {
    return {
      success: false,
      boltsReloaded: 0,
      remainingBolts: bow.reserveAmmo,
      reloadTimeMs: 0,
      progress: 0,
      error: 'Bowstring is drawn (magazine is full)',
    };
  }

  if (bow.reserveAmmo <= 0) {
    return {
      success: false,
      boltsReloaded: 0,
      remainingBolts: 0,
      reloadTimeMs: 0,
      progress: 0,
      error: 'No arrows in quiver',
    };
  }

  const boltsToReload = Math.min(
    bow.definition.stats.magazineCapacity - bow.currentMagazine,
    bow.reserveAmmo,
  );
  const reloadTime = bow.definition.stats.reloadTime;

  bow.state = 'reloading';
  bow.lastReloadTime = Date.now();

  setTimeout(() => {
    bow.currentMagazine += boltsToReload;
    bow.reserveAmmo -= boltsToReload;
    bow.state = 'idle';
    bow.lastReloadTime = 0;
  }, reloadTime);

  return {
    success: true,
    boltsReloaded: boltsToReload,
    remainingBolts: bow.reserveAmmo - boltsToReload,
    reloadTimeMs: reloadTime,
    progress: 0,
  };
}

/** Complete bow reload instantly */
export function completeBowReload(bow: WeaponInstance): ReloadResult {
  const result = startBowReload(bow);
  if (result.success) {
    bow.currentMagazine = bow.definition.stats.magazineCapacity;
    bow.state = 'idle';
    bow.lastReloadTime = 0;
    return { ...result, progress: 1 };
  }
  return result;
}
