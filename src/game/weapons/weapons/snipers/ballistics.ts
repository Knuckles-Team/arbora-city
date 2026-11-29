// GAME-WEAPONS-SNIPERS-R007

import type { WeaponInstance } from '../types.js';

/** Bullet drop result */
export interface BulletDropResult {
  dropMeters: number;
  requiredElevation: number; // degrees to compensate
  flightTime: number;
}

/**
 * Calculate bullet drop for a long-range sniper shot.
 * Uses gravity model: drop = 0.5 * g * t^2
 * Returns drop in meters and required elevation compensation.
 */
export function calculateBulletDrop(
  _sniper: WeaponInstance,
  distance: number,
  muzzleVelocity: number = 900,
): BulletDropResult {
  if (distance <= 0 || muzzleVelocity <= 0) {
    return { dropMeters: 0, requiredElevation: 0, flightTime: 0 };
  }

  const flightTime = distance / muzzleVelocity;
  const gravity = 9.81;
  const dropMeters = 0.5 * gravity * flightTime * flightTime;

  // Required elevation to compensate for drop
  // Simple approximation: elevation ≈ drop / distance * (180/PI)
  const requiredElevation = (dropMeters / distance) * (180 / Math.PI) * 100;

  return {
    dropMeters: Math.round(dropMeters * 100) / 100,
    requiredElevation: Math.round(requiredElevation * 100) / 100,
    flightTime: Math.round(flightTime * 1000) / 1000,
  };
}
