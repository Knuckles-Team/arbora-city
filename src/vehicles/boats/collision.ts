// GAME-VEHICLES-BOATS-R008
// Handle collisions between boats and objects.

import type { BoatState, Vec3 } from '../../types.js';
import type { CrashEvent } from '../interfaces.js';

/** Boat collision system. */
export class BoatCollisionSystem {
  /** Boat collision damage factor (boats are more resilient on water). */
  private readonly damageFactor = 0.7;

  /** Handle boat collision (R008). The game handles collisions between boats and objects. */
  handleCollision(
    boatState: BoatState,
    collisionPoint: Vec3,
    impactSpeed: number,
  ): CrashEvent {
    // Calculate damage based on impact speed.
    const damage = Math.min(100, impactSpeed * this.damageFactor);

    // Update boat health.
    boatState.health = Math.max(0, boatState.health - damage);

    // Reduce speed significantly on collision.
    boatState.speed *= 0.3;

    // Check if boat is destroyed.
    if (boatState.health <= 0) {
      boatState.flipped = true;
      boatState.speed = 0;
    }

    return {
      impactSpeed,
      impactAngle: 0, // Simplified for water collisions.
      position: { ...collisionPoint },
      damage,
      soundRequired: impactSpeed > 3,
    };
  }

  /** Handle collision with a specific object type. */
  handleObjectCollision(
    boatState: BoatState,
    objectType: 'rock' | 'buoy' | 'pier' | 'other_boat',
    impactSpeed: number,
  ): number {
    // Different objects cause different damage.
    let damageMultiplier = 1;
    if (objectType === 'rock') damageMultiplier = 2;
    else if (objectType === 'pier') damageMultiplier = 1.5;
    else if (objectType === 'other_boat') damageMultiplier = 0.5;

    const damage = impactSpeed * this.damageFactor * damageMultiplier;
    boatState.health = Math.max(0, boatState.health - damage);
    boatState.speed *= 0.5;

    return damage;
  }

  /** Check if boat is in a critical state. */
  isCritical(boatState: BoatState): boolean {
    return boatState.health < 25;
  }

  /** Check if boat is destroyed. */
  isDestroyed(boatState: BoatState): boolean {
    return boatState.health <= 0 || boatState.flipped;
  }
}
