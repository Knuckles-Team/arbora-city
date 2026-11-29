// GAME-PHYSICS-SPRING-R002 — Spring stiffness setting and management
// spec: GAME-PHYSICS-SPRING-R002

import { type SpringState } from './create.js';

/**
 * Set the stiffness of a spring. Higher stiffness = less stretch.
 */
export function setSpringStiffness(
  spring: SpringState,
  stiffness: number,
): SpringState {
  if (stiffness < 0) {
    return { ...spring, stiffness: 0 };
  }
  return { ...spring, stiffness };
}

/**
 * Set a range of stiffness values for a spring bank.
 * Each spring's stiffness is proportional to its index fraction.
 */
export function setSpringStiffnessRange(
  springs: SpringState[],
  minStiffness: number,
  maxStiffness: number,
  index: number,
  total: number,
): SpringState {
  if (total <= 0) return springs[index] || { stiffness: minStiffness } as SpringState;
  const fraction = index / (total - 1);
  const stiffness = minStiffness + (maxStiffness - minStiffness) * fraction;
  return setSpringStiffness(springs[index], stiffness);
}

/**
 * Get effective stiffness considering spring length.
 * Longer springs may have reduced effective stiffness.
 */
export function getEffectiveStiffness(
  spring: SpringState,
  maxEffectiveLength: number,
): number {
  const stretchRatio = spring.restLength / maxEffectiveLength;
  const effectiveStiffness = spring.stiffness * Math.max(0.1, 1 - stretchRatio * 0.5);
  return Math.max(0, Math.min(10000, effectiveStiffness));
}

/**
 * Soften a spring by a factor (useful for collision response).
 */
export function softenSpring(spring: SpringState, factor: number): SpringState {
  return setSpringStiffness(spring, spring.stiffness * factor);
}
