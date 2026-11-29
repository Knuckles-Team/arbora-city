// GAME-WEAPONS-TURRETS-R004
// GAME-WEAPONS-TURRETS-R005

import type { TurretDeployState } from '../types.js';
import { pickupTurret, removeTurret, getDeployedTurret } from './deploy.js';

/**
 * Picks up a deployed turret.
 * @param turretId - Turret ID
 * @returns Turret state or null
 */
export function pickUpTurret(turretId: string): TurretDeployState | null {
  return pickupTurret(turretId);
}

/**
 * Removes a deployed turret permanently.
 * @param turretId - Turret ID
 * @returns true if removed
 */
export function removeDeployedTurret(turretId: string): boolean {
  return removeTurret(turretId);
}

/**
 * Checks if a turret is deployed.
 */
export function isTurretDeployed(turretId: string): boolean {
  const turret = getDeployedTurret(turretId);
  return turret?.deployed ?? false;
}
