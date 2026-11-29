// GAME-RENDERING-PARTICLES-R006 — Particle collision detection
// spec: GAME-RENDERING-PARTICLES-R006

import { type Particle } from './spawn.js';

/** World collision object. */
export interface CollisionObject {
  /** Identifier. */
  id: string;
  /** Center position. */
  position: { x: number; y: number; z: number };
  /** Radius (for sphere collision). */
  radius: number;
}

/** Collision result. */
export interface CollisionResult {
  /** The colliding particle. */
  particle: Particle;
  /** Collision point. */
  hitPoint: { x: number; y: number; z: number };
  /** Collision normal. */
  normal: { x: number; y: number; z: number };
}

/**
 * Check if a particle collides with any object in the world.
 * Uses sphere-based collision (particle radius = size/2).
 * @param particle - Particle to check.
 * @param objects - World collision objects.
 * @returns Collision result, or undefined if no collision.
 */
export function detectParticleCollision(
  particle: Particle,
  objects: CollisionObject[],
): CollisionResult | undefined {
  const particleRadius = particle.size * 0.5;

  for (const obj of objects) {
    const dx = particle.x - obj.position.x;
    const dy = particle.y - obj.position.y;
    const dz = particle.z - obj.position.z;
    const distSq = dx * dx + dy * dy + dz * dz;
    const minDist = particleRadius + obj.radius;

    if (distSq < minDist * minDist) {
      const dist = Math.sqrt(distSq);
      const normal = dist > 0.0001
        ? { x: dx / dist, y: dy / dist, z: dz / dist }
        : { x: 0, y: 0, z: 1 };

      return {
        particle,
        hitPoint: {
          x: obj.position.x + normal.x * obj.radius,
          y: obj.position.y + normal.y * obj.radius,
          z: obj.position.z + normal.z * obj.radius,
        },
        normal,
      };
    }
  }

  return undefined;
}

/**
 * Check collision between all particles and all objects.
 * Returns a list of collision results.
 * @param particles - Particles to check.
 * @param objects - World objects.
 * @returns Array of collision results.
 */
export function detectAllCollisions(
  particles: Particle[],
  objects: CollisionObject[],
): CollisionResult[] {
  const results: CollisionResult[] = [];

  for (const particle of particles) {
    if (!particle.active) continue;
    const collision = detectParticleCollision(particle, objects);
    if (collision) {
      results.push(collision);
    }
  }

  return results;
}

/**
 * Broad-phase collision check (spatial hash optimization).
 * Groups particles into grid cells for faster collision detection.
 * @param particles - Particles to index.
 * @param gridSize - Cell size.
 * @returns Spatial hash map.
 */
export function broadPhaseCollisionCheck(
  particles: Particle[],
  gridSize: number,
): Map<string, Particle[]> {
  const grid = new Map<string, Particle[]>();

  for (const particle of particles) {
    if (!particle.active) continue;

    const gx = Math.floor(particle.x / gridSize);
    const gy = Math.floor(particle.y / gridSize);
    const gz = Math.floor(particle.z / gridSize);
    const key = `${gx},${gy},${gz}`;

    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push(particle);
  }

  return grid;
}

/**
 * Resolve a particle collision by bouncing it.
 * Modifies the particle velocity in place.
 * @param particle - Particle to resolve.
 * @param normal - Collision normal.
 * @param restitution - Bounciness (0-1).
 */
export function resolveCollision(
  particle: Particle,
  normal: { x: number; y: number; z: number },
  restitution: number = 0.5,
): void {
  // Reflect velocity
  const dot = particle.vx * normal.x + particle.vy * normal.y + particle.vz * normal.z;

  particle.vx -= 2 * dot * normal.x * restitution;
  particle.vy -= 2 * dot * normal.y * restitution;
  particle.vz -= 2 * dot * normal.z * restitution;

  // Dampen slightly on collision
  particle.vx *= 0.9;
  particle.vy *= 0.9;
  particle.vz *= 0.9;
}
