// GAME-PHYSICS-COLLISIONS-R006 — Ignore specified collision pairs

import type { CollisionIgnorePair } from '../../types/physics.js';

/**
 * Collision pair ignore manager that tracks pairs of shape IDs
 * that should be excluded from collision detection.
 */
export class CollisionIgnoreManager {
  private ignoredPairs: Map<string, true> = new Map();

  /**
   * Check if a collision pair should be ignored.
   * @param shapeA - First shape ID
   * @param shapeB - Second shape ID
   * @returns Whether this pair is ignored
   */
  shouldIgnore(shapeA: string, shapeB: string): boolean {
    const key1 = `${shapeA}::${shapeB}`;
    const key2 = `${shapeB}::${shapeA}`;
    return this.ignoredPairs.has(key1) || this.ignoredPairs.has(key2);
  }

  /**
   * Add a collision pair to the ignore list.
   * @param pair - The pair of shape IDs to ignore
   */
  addIgnorePair(pair: CollisionIgnorePair): void {
    const key = `${pair.shapeA}::${pair.shapeB}`;
    this.ignoredPairs.set(key, true);
    // Also register the reverse for convenience
    this.ignoredPairs.set(`${pair.shapeB}::${pair.shapeA}`, true);
  }

  /**
   * Remove a collision pair from the ignore list.
   * @param shapeA - First shape ID
   * @param shapeB - Second shape ID
   */
  removeIgnorePair(shapeA: string, shapeB: string): void {
    this.ignoredPairs.delete(`${shapeA}::${shapeB}`);
    this.ignoredPairs.delete(`${shapeB}::${shapeA}`);
  }

  /** Clear all ignored pairs. */
  clear(): void {
    this.ignoredPairs.clear();
  }
}
