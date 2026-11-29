// GAME-PHYSICS-COLLISIONS-R008 — Update collision transforms

import type { CollisionShape, Vector3, EulerRotation } from '../../types/physics.js';

/**
 * Update the position and rotation of a collision shape.
 *
 * @param shape - The collision shape to update
 * @param position - New position (undefined to keep current)
 * @param rotation - New rotation (undefined to keep current)
 */
export function updateTransform(
  shape: CollisionShape,
  position?: Vector3,
  rotation?: EulerRotation,
): void {
  if (position !== undefined) {
    shape.position = { ...position };
  }
  if (rotation !== undefined) {
    shape.rotation = { ...rotation };
  }
}

/**
 * Set the enabled state of a collision shape.
 *
 * @param shape - The collision shape
 * @param enabled - Whether the shape should be enabled
 */
export function setEnabled(shape: CollisionShape, enabled: boolean): void {
  shape.enabled = enabled;
}
