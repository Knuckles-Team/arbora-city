// GAME-WEAPONS-MELEE-R003
// GAME-WEAPONS-MELEE-R004
// GAME-WEAPONS-MELEE-R005
// GAME-WEAPONS-MELEE-R006
// GAME-WEAPONS-MELEE-R007
// GAME-WEAPONS-MELEE-R008

import type { WeaponInstance } from '../types.js';
import type { MeleeSwingState } from '../types.js';

/** Active melee swings */
const activeSwings: Map<string, MeleeSwingState> = new Map();

/**
 * Swing a melee weapon.
 * @param melee - The melee weapon instance
 * @param swingType - Type of swing (light, heavy, combo)
 * @param comboIndex - Combo index for combo attacks
 * @returns Swing state or null
 */
export function swingMelee(
  melee: WeaponInstance,
  swingType: 'light' | 'heavy' = 'light',
  comboIndex: number = 0,
): MeleeSwingState | null {
  if (melee.state === 'reloading' || melee.state === 'broken') return null;

  const state: MeleeSwingState = {
    active: true,
    progress: 0,
    swingType,
    comboIndex,
    comboWindowMs: 500,
    lastComboAt: Date.now(),
    damage: calculateDamage(melee, swingType, comboIndex),
    range: melee.definition.stats.range,
  };

  activeSwings.set(melee.definition.id, state);

  // Complete swing after animation time
  const swingDuration = swingType === 'heavy' ? 600 : 300;
  setTimeout(() => {
    state.active = false;
    activeSwings.delete(melee.definition.id);
  }, swingDuration);

  melee.state = 'firing';
  melee.lastFireTime = Date.now();

  return state;
}

/**
 * Detect if a melee swing hits a target.
 * @param melee - The melee weapon
 * @param targetPosition - Target position
 * @param targetDistance - Distance to target
 * @returns true if hit
 */
export function detectMeleeHit(
  melee: WeaponInstance,
  targetPosition: { x: number; y: number; z: number },
  targetDistance: number,
): boolean {
  const swing = activeSwings.get(melee.definition.id);
  if (!swing || !swing.active) return false;

  // Melee range is very short (1-3 units)
  return targetDistance <= melee.definition.stats.range;
}

/**
 * Apply melee damage to a target.
 * @param melee - The melee weapon
 * @param targetHealth - Target's current health
 * @param targetArmor - Target's armor value
 * @returns Damage dealt and remaining health
 */
export function applyMeleeDamage(
  melee: WeaponInstance,
  targetHealth: number,
  targetArmor: number,
  comboCount: number = 0,
): { damage: number; remainingHealth: number; isHeadshot: boolean } {
  let damage = melee.definition.stats.damage;

  // Combo bonus: +15% per combo hit, max 50%
  if (comboCount > 0) {
    const bonusPct = Math.min(comboCount, 3) * 0.15;
    damage = Math.round(damage * (1 + bonusPct));
  }

  // Apply armor mitigation
  const armorMitigation = targetArmor * 0.5;
  damage = Math.max(1, damage - Math.round(armorMitigation));

  const remainingHealth = Math.max(0, targetHealth - damage);
  const isHeadshot = Math.random() < 0.1; // 10% chance

  if (isHeadshot) {
    damage = Math.round(damage * 2);
  }

  return {
    damage,
    remainingHealth,
    isHeadshot,
  };
}

/**
 * Perform a melee combo attack with increased damage.
 * @param melee - The melee weapon
 * @param comboWindowMs - Max time between hits
 * @returns Swing state
 */
export function meleeCombo(
  melee: WeaponInstance,
  comboWindowMs: number = 500,
): MeleeSwingState | null {
  const swing = activeSwings.get(melee.definition.id);
  let comboIndex = 0;

  if (swing && swing.active) {
    comboIndex = swing.comboIndex + 1;
  }

  // Reset combo if window expired
  if (swing) {
    const elapsed = Date.now() - swing.lastComboAt;
    if (elapsed > comboWindowMs) {
      comboIndex = 0;
    }
  }

  return swingMelee(melee, 'light', comboIndex);
}

/**
 * Perform a power attack with slower swing but higher damage.
 * @param melee - The melee weapon
 * @returns Swing state
 */
export function powerAttack(melee: WeaponInstance): MeleeSwingState | null {
  return swingMelee(melee, 'heavy');
}

/**
 * Apply stagger effect to target on melee hit.
 * @param melee - The melee weapon
 * @returns Stagger magnitude (0-1)
 */
export function applyStagger(melee: WeaponInstance): number {
  const damage = melee.definition.stats.damage;
  const swing = activeSwings.get(melee.definition.id);

  if (!swing) return 0;

  // Heavy attacks stagger more
  const baseStagger = swing.swingType === 'heavy' ? 0.8 : 0.3;
  const comboBonus = Math.min(swing.comboIndex, 3) * 0.05;

  return Math.min(1, baseStagger + comboBonus);
}

/**
 * Get current combo count for melee.
 */
export function getComboCount(melee: WeaponInstance): number {
  const swing = activeSwings.get(melee.definition.id);
  return swing?.comboIndex ?? 0;
}

/**
 * Get current combo count for melee (aliased for public API).
 */
export function getMeleeComboCount(melee: WeaponInstance): number {
  return getComboCount(melee);
}

/**
 * Internal: calculate damage based on swing type and combo.
 */
function calculateDamage(melee: WeaponInstance, swingType: string, comboIndex: number): number {
  let damage = melee.definition.stats.damage;

  if (swingType === 'heavy') {
    damage = Math.round(damage * 1.5);
  }

  if (comboIndex > 0) {
    damage = Math.round(damage * (1 + comboIndex * 0.15));
  }

  return damage;
}
