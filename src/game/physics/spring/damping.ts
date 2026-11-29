// GAME-PHYSICS-SPRING-R003 — Spring damping setting and management
// spec: GAME-PHYSICS-SPRING-R003

import { type SpringState } from './create.js';

export interface DampingConfig {
  /** Linear damping coefficient (velocity-dependent) */
  linear: number;
  /** Angular damping coefficient (rotation-dependent) */
  angular?: number;
  /** Critical damping threshold */
  criticalThreshold?: number;
}

/**
 * Set the damping of a spring. Higher damping = less oscillation.
 */
export function setSpringDamping(
  spring: SpringState,
  damping: number,
): SpringState {
  if (damping < 0) {
    return { ...spring, damping: 0 };
  }
  return { ...spring, damping };
}

/**
 * Calculate the damping ratio (zeta).
 * ζ = damping / (2 * sqrt(stiffness * mass))
 * ζ < 1: underdamped (oscillates)
 * ζ = 1: critically damped (fastest return without oscillation)
 * ζ > 1: overdamped (slow return)
 */
export function calculateDampingRatio(
  spring: SpringState,
  mass: number,
): number {
  if (mass <= 0 || spring.stiffness <= 0) return 0;
  const denominator = 2 * Math.sqrt(spring.stiffness * mass);
  if (denominator === 0) return 0;
  return spring.damping / denominator;
}

/**
 * Check if a spring is critically damped.
 */
export function isCriticallyDamped(
  spring: SpringState,
  mass: number,
  tolerance: number = 0.05,
): boolean {
  const ratio = calculateDampingRatio(spring, mass);
  return Math.abs(ratio - 1) <= tolerance;
}

/**
 * Adjust damping to achieve a target damping ratio.
 */
export function setTargetDamping(
  spring: SpringState,
  mass: number,
  targetRatio: number,
): SpringState {
  if (mass <= 0 || spring.stiffness <= 0) {
    return setSpringDamping(spring, 0);
  }
  const requiredDamping = 2 * Math.sqrt(spring.stiffness * mass) * targetRatio;
  return setSpringDamping(spring, Math.max(0, requiredDamping));
}
