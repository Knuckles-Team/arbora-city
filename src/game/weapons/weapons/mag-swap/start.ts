// GAME-WEAPONS-MAG-SWAP-R001
// GAME-WEAPONS-MAG-SWAP-R002
// GAME-WEAPONS-MAG-SWAP-R003
// GAME-WEAPONS-MAG-SWAP-R004

/** Reload state per weapon */
interface ReloadStateEntry {
  active: boolean;
  progress: number;
  startTime: number;
  duration: number;
  magazineBeforeReload: number;
  ammoUsed: number;
  canInterrupt: boolean;
}

const reloadStates: Map<string, ReloadStateEntry> = new Map();

/**
 * Starts a magazine swap animation.
 * @param weaponId - The weapon ID
 * @param reloadTime - Duration of the reload in seconds
 * @param ammoUsed - Amount of ammo used in this reload
 * @param canInterrupt - Whether the reload can be interrupted
 */
export function startMagazineSwap(
  weaponId: string,
  reloadTime: number,
  ammoUsed: number,
  canInterrupt: boolean,
): void {
  reloadStates.set(weaponId, {
    active: true,
    progress: 0,
    startTime: Date.now(),
    duration: reloadTime * 1000, // convert to ms
    magazineBeforeReload: ammoUsed,
    ammoUsed,
    canInterrupt,
  });
}

/**
 * Gets the current reload progress for a weapon.
 * @param weaponId - The weapon ID
 * @returns Progress 0-1, or -1 if not reloading
 */
export function getSwapProgress(weaponId: string): number {
  const entry = reloadStates.get(weaponId);
  if (!entry) return -1;

  if (!entry.active) return -1;

  const elapsed = Date.now() - entry.startTime;
  const progress = Math.min(1, elapsed / entry.duration);
  reloadStates.get(weaponId)!.progress = progress;
  return progress;
}

/**
 * Checks if a weapon is currently swapping magazines.
 */
export function isMagazineSwapping(weaponId: string): boolean {
  const entry = reloadStates.get(weaponId);
  return entry?.active ?? false;
}

/**
 * Interrupts a magazine swap.
 * @param weaponId - The weapon ID
 * @param magazineBeforeReload - Magazine count before reload started
 * @returns true if interrupted successfully
 */
export function interruptMagazineSwap(
  weaponId: string,
  _magazineBeforeReload: number,
): boolean {
  const entry = reloadStates.get(weaponId);
  if (!entry || !entry.canInterrupt) return false;

  entry.active = false;
  entry.progress = 0;
  return true;
}

/**
 * Completes the magazine swap.
 * Resets reload state.
 */
export function completeMagazineSwap(weaponId: string): void {
  const entry = reloadStates.get(weaponId);
  if (!entry) return;

  entry.active = false;
  entry.progress = 1;
  setTimeout(() => {
    reloadStates.delete(weaponId);
  }, 500);
}

/**
 * Updates all active reload states.
 * Auto-completes any reloads that have finished.
 */
export function updateAllReloadStates(): void {
  for (const [weaponId, entry] of reloadStates.entries()) {
    if (!entry.active) continue;

    const elapsed = Date.now() - entry.startTime;
    const progress = elapsed / entry.duration;

    if (progress >= 1) {
      completeMagazineSwap(weaponId);
    }
  }
}
