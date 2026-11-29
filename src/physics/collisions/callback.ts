// GAME-PHYSICS-COLLISIONS-R005 — Collision callback registration

import type { CollisionEvent } from '../../types/physics.js';

/** Callback type for collision events. */
export type CollisionCallback = (event: CollisionEvent) => void;

/**
 * Collision event manager that tracks registered callbacks and fires them
 * when collisions occur between shapes.
 */
export class CollisionCallbackManager {
  private callbacks: CollisionCallback[] = [];

  /** Register a collision event callback. */
  onCollision(callback: CollisionCallback): void {
    this.callbacks.push(callback);
  }

  /** Remove a previously registered callback. */
  offCollision(callback: CollisionCallback): void {
    const index = this.callbacks.indexOf(callback);
    if (index >= 0) {
      this.callbacks.splice(index, 1);
    }
  }

  /**
   * Fire all registered callbacks with the given collision event.
   * @param event - The collision event to dispatch
   */
  fire(event: CollisionEvent): void {
    for (const cb of this.callbacks) {
      cb(event);
    }
  }
}
