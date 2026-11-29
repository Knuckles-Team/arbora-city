// GAME-WEAPONS-TURRETS-R003

import type { TurretDeployState } from '../types.js';
import { fireTurret, getDeployedTurret } from './deploy.js';

/**
 * Fires a turret at its current target.
 * @param turretId - Turret ID
 * @param targets - Potential targets
 * @returns Whether the turret fired successfully
 */
export function fireTurretAttack(
  turretId: string,
  targets: { id: string; position: { x: number; y: number; z: number }; health: number }[],
): { hit: boolean; damage: number }[] {
  const turret = getDeployedTurret(turretId);
  if (!turret || !turret.deployed || turret.ammoInMagazine <= 0) return [];

  const fired = fireTurret(turretId);
  if (!fired) return [];

  // Apply damage to targets in range
  const results: { hit: boolean; damage: number }[] = [];

  for (const target of targets) {
    const distance = Math.sqrt(
      target.position.x ** 2 + target.position.y ** 2 + target.position.z ** 2,
    );

    if (distance <= 80) { // Turret range
      results.push({ hit: true, damage: 25 });
    }
  }

  return results;
}
