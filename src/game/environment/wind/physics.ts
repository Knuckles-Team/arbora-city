// GAME-ENVIRONMENT-WIND-R004 — Wind physics on objects

import { type Position3 } from '../types';

/**
 * A physics object that can be affected by wind.
 */
export interface WindAffectable {
  /** Object identifier. */
  id: string;
  /** Object mass in kg. */
  mass: number;
  /** Object position. */
  position: Position3;
  /** Velocity vector. */
  velocity: { x: number; y: number; z: number };
  /** Drag coefficient (higher = more affected by wind). */
  dragCoefficient: number;
  /** Whether the object is grounded. */
  grounded: boolean;
  /** Maximum drag coefficient for wind calculation. */
  maxDragCoefficient: number;
}

/**
 * Apply wind force to an affectable object.
 * Returns the updated velocity.
 */
export function applyWindToAffectable(
  obj: WindAffectable,
  windForceX: number,
  windForceZ: number,
  deltaTime: number
): { x: number; y: number; z: number } {
  if (obj.grounded && obj.mass > 50) {
    // Heavy grounded objects resist wind
    return obj.velocity;
  }

  // Calculate wind force on object
  const effectiveDrag = Math.min(obj.dragCoefficient, obj.maxDragCoefficient);
  const forceX = windForceX * effectiveDrag;
  const forceZ = windForceZ * effectiveDrag;

  // Apply force to velocity (F = ma, a = F/m)
  const ax = forceX / obj.mass;
  const az = forceZ / obj.mass;

  obj.velocity.x += ax * deltaTime * 60;
  obj.velocity.z += az * deltaTime * 60;

  // Apply ground friction
  if (obj.grounded) {
    obj.velocity.x *= 0.95;
    obj.velocity.z *= 0.95;
  }

  return { ...obj.velocity };
}

/**
 * Apply wind to a list of affectable objects.
 * Returns updated objects.
 */
export function applyWindToObjects(
  objects: WindAffectable[],
  windForceX: number,
  windForceZ: number,
  deltaTime: number
): WindAffectable[] {
  for (const obj of objects) {
    applyWindToAffectable(obj, windForceX, windForceZ, deltaTime);
  }
  return objects;
}
