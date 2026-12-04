// CITY-DRIVING-R019.5
// Fire helicopter-mounted weapons.

import type { HelicopterState } from '../types.js';
import type { HeliType } from './define.js';

/** Weapon impact result. */
export interface WeaponImpact {
  hit: boolean;
  damage: number;
  targetId?: string;
}

/** Helicopter weapons system. */
export class HeliWeaponsSystem {
  /** Fire helicopter weapons (R006). The game fires mounted weapons from the helicopter. */
  fire(
    heliState: HelicopterState,
    heliType: HeliType,
    targetPosition: { x: number; y: number; z: number },
  ): WeaponImpact[] {
    // Check if helicopter has weapons.
    if (heliType.weapons.length === 0) {
      return [{ hit: false, damage: 0 }];
    }

    // Check if in range.
    const range = 200;
    const distance = Math.sqrt(
      (targetPosition.x - heliState.position.x) * (targetPosition.x - heliState.position.x) +
      (targetPosition.y - heliState.position.y) * (targetPosition.y - heliState.position.y),
    );

    if (distance > range) {
      return [{ hit: false, damage: 0, targetId: undefined }];
    }

    // Determine if hit (simplified: closer = more likely).
    const hitChance = Math.max(0, 1 - distance / range);
    const hit = Math.random() < hitChance;

    if (hit) {
      // Calculate damage based on weapon type.
      const weapon = heliType.weapons[0];
      const baseDamage = weapon === 'rockets' ? 50 : 25;
      const altitudeFactor = Math.max(0.5, 1 - heliState.altitude / heliType.maxAltitude);

      return [{ hit: true, damage: baseDamage * altitudeFactor, targetId: undefined }];
    }

    return [{ hit: false, damage: 0 }];
  }

  /** Start firing a specific weapon. */
  startFiring(heliState: HelicopterState, weaponId: string): boolean {
    if (!heliState.firingWeapons) {
      heliState.firingWeapons = true;
      heliState.activeWeapon = weaponId;
      return true;
    }
    return false;
  }

  /** Stop firing current weapon. */
  stopFiring(heliState: HelicopterState): void {
    heliState.firingWeapons = false;
    heliState.activeWeapon = '';
  }

  /** Check if firing weapons. */
  isFiring(heliState: HelicopterState): boolean {
    return heliState.firingWeapons;
  }
}
