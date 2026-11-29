// GAME-WEAPONS-COMBO-R001
// GAME-WEAPONS-COMBO-R002
// GAME-WEAPONS-COMBO-R003
// GAME-WEAPONS-COMBO-R004

import type { ComboState } from '../types.js';

/** Default combo window in milliseconds */
const DEFAULT_WINDOW_MS = 3000;

/** Combo state per weapon */
interface ComboEntry {
  state: ComboState;
}

const comboStates: Map<string, ComboEntry> = new Map();

/**
 * Starts a combo counter on first hit.
 * @param weaponId - The weapon ID
 * @param windowMs - Max time between hits to maintain combo
 * @returns The created combo state
 */
export function startCombo(
  weaponId: string,
  windowMs: number = DEFAULT_WINDOW_MS,
): ComboState {
  const state: ComboState = {
    count: 1,
    startTime: Date.now(),
    windowMs,
    lastHitTime: Date.now(),
    isActive: true,
  };
  comboStates.set(weaponId, { state });
  return state;
}

/**
 * Extends the combo time window on each hit.
 * @param weaponId - The weapon ID
 * @returns true if the combo was extended
 */
export function extendCombo(weaponId: string): boolean {
  const entry = comboStates.get(weaponId);
  if (!entry || !entry.state.isActive) return false;

  entry.state.count++;
  entry.state.lastHitTime = Date.now();
  return true;
}

/**
 * Applies bonus damage for combo hits.
 * Bonus scales linearly: 10% per combo hit, up to 50%.
 * @param weaponId - The weapon ID
 * @param baseDamage - Base damage to apply bonus to
 * @returns The bonus damage amount
 */
export function getComboBonus(weaponId: string, baseDamage: number): number {
  const entry = comboStates.get(weaponId);
  if (!entry || !entry.state.isActive) return 0;

  const comboCount = entry.state.count;
  const bonusPercent = Math.min(comboCount, 5) * 0.10; // max 50%
  return Math.round(baseDamage * bonusPercent * 100) / 100;
}

/**
 * Resets the combo on timeout.
 * Checks if the combo has expired and removes it if so.
 * @param weaponId - The weapon ID
 * @returns true if the combo was expired and removed
 */
export function checkComboTimeout(weaponId: string): boolean {
  const entry = comboStates.get(weaponId);
  if (!entry) return false;

  const elapsed = Date.now() - entry.state.lastHitTime;
  if (elapsed >= entry.state.windowMs) {
    comboStates.delete(weaponId);
    return true;
  }
  return false;
}

/**
 * Gets the current combo count for a weapon.
 */
export function getComboCount(weaponId: string): number {
  const entry = comboStates.get(weaponId);
  if (!entry || !entry.state.isActive) return 0;
  return entry.state.count;
}

/**
 * Gets the current combo state.
 */
export function getComboState(weaponId: string): ComboState | undefined {
  const entry = comboStates.get(weaponId);
  if (!entry) return undefined;
  return { ...entry.state };
}

/**
 * Updates all active combo states.
 * Removes expired combos.
 */
export function updateAllCombos(): void {
  for (const weaponId of comboStates.keys()) {
    checkComboTimeout(weaponId);
  }
}
