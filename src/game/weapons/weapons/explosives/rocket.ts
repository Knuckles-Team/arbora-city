// CITY-COMBAT-R001.6
// CITY-COMBAT-R023.2

import type { WeaponInstance } from '../types.js';
import type { ExplosionState } from '../types.js';
import { getExplosionProps } from './define.js';

/**
 * Fire a rocket from a rocket launcher.
 * Creates a rocket projectile that detonates on impact.
 * @param launcher - The rocket launcher instance
 * @returns Explosion state or null
 */
export function fireRocket(launcher: WeaponInstance): ExplosionState | null {
  const props = getExplosionProps(launcher.definition.id);
  if (!props) return null;

  const explosion: ExplosionState = {
    position: { x: 0, y: 0, z: 0 },
    blastRadius: props.blastRadius,
    maxDamage: props.maxDamage,
    falloffRate: props.damageFalloffRate,
    active: true,
    createdAt: Date.now(),
    duration: 300,
    effectType: 'normal',
  };

  // Rocket detonates instantly on impact (delay = 0)
  setTimeout(() => {
    detonateExplosion(explosion, []);
  }, props.delayBeforeExplode);

  return explosion;
}

/**
 * Detonate an explosion with target list.
 */
export function detonateExplosion(
  explosion: ExplosionState,
  targets: { id: string; position: { x: number; y: number; z: number } }[],
): { id: string; damage: number }[] {
  const results: { id: string; damage: number }[] = [];

  for (const target of targets) {
    const distance = Math.sqrt(
      target.position.x * target.position.x + target.position.y * target.position.y + target.position.z * target.position.z,
    );

    if (distance <= explosion.blastRadius) {
      const falloff = Math.max(0, 1 - (distance / explosion.blastRadius) * explosion.falloffRate);
      results.push({ id: target.id, damage: Math.round(explosion.maxDamage * falloff) });
    }
  }

  explosion.active = false;
  return results;
}
