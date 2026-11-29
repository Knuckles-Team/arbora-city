// GAME-WEAPONS-TURRETS-R005

import { removeDeployedTurret, isTurretDeployed } from './pickup.js';

/**
 * Removes a turret from the world.
 * @param turretId - Turret ID
 * @returns true if removed successfully
 */
export function remove(turretId: string): boolean {
  return removeDeployedTurret(turretId);
}

/**
 * Checks turret deployment status.
 */
export function deployed(turretId: string): boolean {
  return isTurretDeployed(turretId);
}
