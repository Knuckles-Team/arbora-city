// GAME-WEAPONS-EXPLOSIVES-R001
// GAME-WEAPONS-EXPLOSIVES-R002
// GAME-WEAPONS-EXPLOSIVES-R004
// GAME-WEAPONS-EXPLOSIVES-R005

import type { WeaponInstance } from '../types.js';
import type { ExplosionState } from '../types.js';
import { getExplosionProps } from './define.js';

/** Active explosions in the world */
const activeExplosions: ExplosionState[] = [];

/**
 * Throw a hand grenade with a fuse timer.
 * @param grenade - The grenade weapon instance
 * @returns Explosion state or null
 */
export function throwHandGrenade(grenade: WeaponInstance): ExplosionState | null {
  const props = getExplosionProps(grenade.definition.id);
  if (!props) return null;

  const explosion: ExplosionState = {
    position: { x: 0, y: 0, z: 0 },
    blastRadius: props.blastRadius,
    maxDamage: props.maxDamage,
    falloffRate: props.damageFalloffRate,
    active: true,
    createdAt: Date.now() + props.fuseTime,
    duration: 500,
    effectType: 'normal',
  };

  activeExplosions.push(explosion);

  // Auto-detonate after fuse
  setTimeout(() => {
    explodeExplosion(explosion);
  }, props.fuseTime);

  return explosion;
}

/**
 * Throw a frag grenade with a larger blast radius.
 * @param grenade - The frag grenade instance
 * @returns Explosion state or null
 */
export function throwFragGrenade(grenade: WeaponInstance): ExplosionState | null {
  const props = getExplosionProps(grenade.definition.id);
  if (!props) return null;

  const explosion: ExplosionState = {
    position: { x: 0, y: 0, z: 0 },
    blastRadius: props.blastRadius * 1.2, // Larger than hand grenade
    maxDamage: props.maxDamage,
    falloffRate: props.damageFalloffRate,
    active: true,
    createdAt: Date.now() + props.fuseTime,
    duration: 600,
    effectType: 'normal',
  };

  activeExplosions.push(explosion);

  setTimeout(() => {
    explodeExplosion(explosion);
  }, props.fuseTime);

  return explosion;
}

/**
 * Detonate an explosive and apply damage within blast radius.
 * @param explosion - The explosion to detonate
 * @param targets - Array of potential targets with positions
 * @returns Array of damage dealt to each target
 */
export function detonateExplosion(
  explosion: ExplosionState,
  targets: { id: string; position: { x: number; y: number; z: number }; health: number }[],
): { id: string; damage: number }[] {
  const results: { id: string; damage: number }[] = [];

  for (const target of targets) {
    const distance = Math.sqrt(
      target.position.x * target.position.x +
      target.position.y * target.position.y +
      target.position.z * target.position.z,
    );

    if (distance <= explosion.blastRadius) {
      const falloff = Math.max(0, 1 - (distance / explosion.blastRadius) * explosion.falloffRate);
      const damage = Math.round(explosion.maxDamage * falloff);
      results.push({ id: target.id, damage });
    }
  }

  explosion.active = false;
  return results;
}

/**
 * Calculate blast damage based on distance from explosion center.
 * @param distance - Distance from explosion center
 * @param maxDamage - Maximum damage at center
 * @param blastRadius - Radius of the explosion
 * @param falloffRate - How quickly damage decreases
 * @returns Damage at distance
 */
export function calculateBlastDamage(
  distance: number,
  maxDamage: number,
  blastRadius: number,
  falloffRate: number,
): number {
  if (distance > blastRadius) return 0;
  const falloff = Math.max(0, 1 - (distance / blastRadius) * falloffRate);
  return Math.round(maxDamage * falloff);
}

/**
 * Internal: mark an explosion as detonated.
 */
function explodeExplosion(explosion: ExplosionState): void {
  explosion.active = false;
  const index = activeExplosions.indexOf(explosion);
  if (index >= 0) {
    activeExplosions.splice(index, 1);
  }
}

/**
 * Get all active explosions.
 */
export function getActiveExplosions(): ExplosionState[] {
  return activeExplosions.filter((e) => e.active);
}
