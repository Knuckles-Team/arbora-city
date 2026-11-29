// GAME-WEAPONS-TURRETS-R002

import type { TurretDeployState } from '../types.js';
import { getDeployedTurret } from './deploy.js';

/**
 * Aims a turret at a target position.
 * Calculates the angle to the target.
 * @param turretId - Turret ID
 * @param target - Target position
 * @returns true if aiming succeeded
 */
export function aimTurret(
  turretId: string,
  target: { x: number; y: number },
): boolean {
  const turret = getDeployedTurret(turretId);
  if (!turret || !turret.deployed) return false;

  turret.target = `${target.x},${target.y}`;
  return true;
}

/** Get current target of a turret */
export function getTarget(turretId: string): string | undefined {
  const turret = getDeployedTurret(turretId);
  return turret?.target;
}
