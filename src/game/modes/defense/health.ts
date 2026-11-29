// GAME-MODES-DEFENSE-R005 — Track base health during waves

import { getBase, type DefenseBase } from './start';

/**
 * Track base health during waves.
 * GAME-MODES-DEFENSE-R005
 */
export function damageBase(amount: number): { destroyed: boolean } {
  const base = getBase();
  base.currentHealth -= amount;
  if (base.currentHealth <= 0) {
    base.currentHealth = 0;
    return { destroyed: true };
  }
  return { destroyed: false };
}

/**
 * Get the current base health.
 */
export function getBaseHealth(): number {
  return getBase().currentHealth;
}

/**
 * Get the base health percentage.
 */
export function getBaseHealthPercent(): number {
  const base = getBase();
  return (base.currentHealth / base.maxHealth) * 100;
}

/**
 * Check if the base is destroyed.
 */
export function isBaseDestroyed(): boolean {
  return getBase().currentHealth <= 0;
}

/**
 * Repair the base by a given amount.
 */
export function repairBase(amount: number): void {
  const base = getBase();
  base.currentHealth = Math.min(base.maxHealth, base.currentHealth + amount);
}

/**
 * Get the base state.
 */
export function getBaseState(): DefenseBase {
  return getBase();
}

/**
 * Reset base health (for testing).
 */
export function resetBaseHealth(): void {
  getBase().currentHealth = getBase().maxHealth;
}
