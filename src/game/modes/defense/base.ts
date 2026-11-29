// GAME-MODES-DEFENSE-R002 — Define a base to defend

import { type WorldPosition } from '../../types/mode';
import { getBase, type DefenseBase } from './start';

/**
 * Define a base to defend.
 * GAME-MODES-DEFENSE-R002
 */
export function defineBase(position: WorldPosition, radius: number, maxHealth: number): DefenseBase {
  const base = getBase();
  base.position = position;
  base.radius = radius;
  base.maxHealth = maxHealth;
  base.currentHealth = maxHealth;
  return base;
}

/**
 * Get the base position.
 */
export function getBasePosition(): WorldPosition {
  return getBase().position;
}

/**
 * Get the base radius.
 */
export function getBaseRadius(): number {
  return getBase().radius;
}

/**
 * Get the base max health.
 */
export function getBaseMaxHealth(): number {
  return getBase().maxHealth;
}

/**
 * Check if a position is within the base radius.
 */
export function isInsideBase(position: WorldPosition): boolean {
  const base = getBase();
  const dx = position.x - base.position.x;
  const dz = position.z - base.position.z;
  return Math.sqrt(dx * dx + dz * dz) <= base.radius;
}
