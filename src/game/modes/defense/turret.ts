// GAME-MODES-DEFENSE-R004 — Allow players to deploy turrets

import { type WorldPosition } from '../../types/mode';

export interface DeployedTurret {
  id: string;
  position: WorldPosition;
  health: number;
  damage: number;
  range: number;
  active: boolean;
}

const turrets: Map<string, DeployedTurret> = new Map();
let turretIdCounter = 0;

/**
 * Deploy a turret at the specified position.
 * GAME-MODES-DEFENSE-R004
 */
export function deployTurret(position: WorldPosition, cost: number, playerCredits: number): { success: boolean; turret?: DeployedTurret; remainingCredits: number } {
  if (playerCredits < cost) {
    return { success: false, remainingCredits: playerCredits };
  }

  turretIdCounter++;
  const turret: DeployedTurret = {
    id: `turret-${turretIdCounter}`,
    position: { ...position },
    health: 100,
    damage: 25,
    range: 50,
    active: true,
  };

  turrets.set(turret.id, turret);
  return { success: true, turret, remainingCredits: playerCredits - cost };
}

/**
 * Get all deployed turrets.
 */
export function getDeployedTurrets(): DeployedTurret[] {
  return Array.from(turrets.values()).filter(t => t.active);
}

/**
 * Get turret count.
 */
export function getTurretCount(): number {
  return turrets.size;
}

/**
 * Check if a position can have a turret deployed (not overlapping another).
 */
export function canDeployAt(position: WorldPosition): boolean {
  for (const turret of turrets.values()) {
    const dx = turret.position.x - position.x;
    const dz = turret.position.z - position.z;
    if (Math.sqrt(dx * dx + dz * dz) < 10) {
      return false;
    }
  }
  return true;
}

/**
 * Get a turret by ID.
 */
export function getTurret(id: string): DeployedTurret | undefined {
  return turrets.get(id);
}

/**
 * Damage a turret.
 */
export function damageTurret(id: string, damage: number): { destroyed: boolean } {
  const turret = turrets.get(id);
  if (!turret) return { destroyed: false };

  turret.health -= damage;
  if (turret.health <= 0) {
    turret.active = false;
    turret.health = 0;
    return { destroyed: true };
  }
  return { destroyed: false };
}

/**
 * Clear all turrets (for testing).
 */
export function clearTurrets(): void {
  turrets.clear();
  turretIdCounter = 0;
}
