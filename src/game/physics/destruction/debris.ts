// GAME-PHYSICS-DESTRUCTION-R004 — Generate debris when an object breaks

import type { Vector3 } from '../../types/physics.js';

let nextFragmentId = 0;

/**
 * Generate debris fragments from a broken object.
 * @param count - Number of debris fragments to create
 * @param position - World position where debris spawns
 * @returns Array of debris fragment definitions
 */
export function generateDebris(count: number, position: Vector3): Array<{
  id: string;
  position: Vector3;
  velocity: Vector3;
  size: number;
  mass: number;
}> {
  const fragments: Array<{ id: string; position: Vector3; velocity: Vector3; size: number; mass: number }> = [];

  for (let i = 0; i < count; i++) {
    fragments.push({
      id: `fragment-${++nextFragmentId}`,
      position: {
        x: position.x + (Math.random() - 0.5) * 0.5,
        y: position.y + (Math.random() - 0.5) * 0.5,
        z: position.z + (Math.random() - 0.5) * 0.5,
      },
      velocity: {
        x: (Math.random() - 0.5) * 4,
        y: Math.random() * 3,
        z: (Math.random() - 0.5) * 4,
      },
      size: 0.1 + Math.random() * 0.3,
      mass: 0.5 + Math.random() * 2,
    });
  }

  return fragments;
}
