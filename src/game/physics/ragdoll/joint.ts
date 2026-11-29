// GAME-PHYSICS-RAGDOLL-R002 — Set joint limits for ragdoll bones

import type { Vector3 } from '../../types/physics.js';

/** Angular joint limit between two ragdoll bones. */
export interface JointLimit {
  parentId: string;
  childId: string;
  minAngle: number;
  maxAngle: number;
  stiffness: number;
}

/**
 * Create a joint limit between two bones.
 *
 * @param parentId - Parent bone ID
 * @param childId - Child bone ID
 * @param minAngle - Minimum allowed angle (radians)
 * @param maxAngle - Maximum allowed angle (radians)
 * @param stiffness - Joint spring stiffness (default 0.5)
 * @returns The joint limit
 */
export function createJointLimit(
  parentId: string,
  childId: string,
  minAngle: number,
  maxAngle: number,
  stiffness: number = 0.5,
): JointLimit {
  return {
    parentId,
    childId,
    minAngle,
    maxAngle,
    stiffness,
  };
}

/**
 * Clamp an angle to the allowed joint limit range.
 *
 * @param currentAngle - Current angle
 * @param minAngle - Minimum angle
 * @param maxAngle - Maximum angle
 * @returns Clamped angle
 */
export function clampJointAngle(currentAngle: number, minAngle: number, maxAngle: number): number {
  if (currentAngle < minAngle) return minAngle;
  if (currentAngle > maxAngle) return maxAngle;
  return currentAngle;
}
