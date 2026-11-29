// GAME-PHYSICS-DESTRUCTION-R001 — Define a destructible object

import type { Vector3 } from '../../types/physics.js';

/** Debris fragment created when an object breaks. */
export interface DebrisFragment {
  id: string;
  position: Vector3;
  velocity: Vector3;
  size: number;
  mass: number;
}

/** Definition of a destructible object with health and debris. */
export interface DestructibleDefinition {
  /** Unique identifier for this destructible type. */
  id: string;
  /** Maximum health points the object can have. */
  maxHealth: number;
  /** List of debris fragments to spawn on destruction. */
  debris: DebrisFragment[];
  /** Whether this object can be broken by impacts. */
  canBreak: boolean;
  /** How many pieces the object breaks into. */
  fragmentCount: number;
}

/** State of a destructible object during gameplay. */
export interface DestructibleObject extends DestructibleDefinition {
  /** Current health (0 = destroyed). */
  currentHealth: number;
  /** Whether the object has been destroyed. */
  destroyed: boolean;
  /** Position in the world. */
  position: Vector3;
}

let nextDebrisId = 0;

/**
 * Create a new destructible object definition.
 * @param id - Unique identifier
 * @param maxHealth - Maximum health points
 * @param fragmentCount - Number of fragments on breakage
 * @returns The destructible definition
 */
export function createDestructibleDefinition(
  id: string,
  maxHealth: number,
  fragmentCount: number = 5,
): DestructibleDefinition {
  return {
    id,
    maxHealth,
    debris: [],
    canBreak: true,
    fragmentCount,
  };
}
