// GAME-PHYSICS-PARTICLE-R002 — Collision detection between particles and objects
// spec: GAME-PHYSICS-PARTICLE-R002

import { type ParticlePosition } from './position.js';

export interface ParticleBounds {
  position: ParticlePosition;
  radius: number;
}

export interface ObjectBounds {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface CollisionResult {
  collided: boolean;
  distance: number;
  normal: { x: number; y: number; z: number };
}

/**
 * Detect collision between two particles using sphere-sphere intersection.
 */
export function detectParticleCollision(
  a: ParticleBounds,
  b: ParticleBounds,
): CollisionResult {
  const dx = b.position.x - a.position.x;
  const dy = b.position.y - a.position.y;
  const dz = b.position.z - a.position.z;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const combinedRadii = a.radius + b.radius;

  if (distance <= combinedRadii && distance > 0) {
    return {
      collided: true,
      distance,
      normal: { x: dx / distance, y: dy / distance, z: dz / distance },
    };
  }

  return {
    collided: false,
    distance,
    normal: { x: 0, y: 0, z: 0 },
  };
}

/**
 * Detect collision between a particle and an AABB object.
 */
export function detectParticleObjectCollision(
  particle: ParticleBounds,
  bounds: ObjectBounds,
): CollisionResult {
  const cx = Math.max(bounds.minX, Math.min(particle.position.x, bounds.maxX));
  const cy = Math.max(bounds.minY, Math.min(particle.position.y, bounds.maxY));
  const cz = Math.max(bounds.minZ, Math.min(particle.position.z, bounds.maxZ));

  const dx = particle.position.x - cx;
  const dy = particle.position.y - cy;
  const dz = particle.position.z - cz;
  const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

  if (distance <= particle.radius) {
    const normalDistance = distance > 0 ? distance : 0.001;
    return {
      collided: true,
      distance,
      normal: { x: dx / normalDistance, y: dy / normalDistance, z: dz / normalDistance },
    };
  }

  return {
    collided: false,
    distance,
    normal: { x: 0, y: 0, z: 0 },
  };
}

/**
 * Broad-phase collision detection using spatial hashing for many particles.
 * Returns pairs of potentially colliding particles.
 */
export function broadPhaseCollisionCheck(
  particles: ParticleBounds[],
  cellSize: number,
): Array<[number, number]> {
  const grid = new Map<string, number[]>();
  const pairs: Array<[number, number]> = [];

  for (let i = 0; i < particles.length; i++) {
    const p = particles[i];
    const gx = Math.floor(p.position.x / cellSize);
    const gy = Math.floor(p.position.y / cellSize);
    const gz = Math.floor(p.position.z / cellSize);
    const key = `${gx},${gy},${gz}`;

    if (!grid.has(key)) grid.set(key, []);
    grid.get(key)!.push(i);

    // Check neighboring cells
    for (let ox = -1; ox <= 1; ox++) {
      for (let oy = -1; oy <= 1; oy++) {
        for (let oz = -1; oz <= 1; oz++) {
          const nKey = `${gx + ox},${gy + oy},${gz + oz}`;
          const neighbors = grid.get(nKey);
          if (neighbors) {
            for (const j of neighbors) {
              if (j < i && !pairs.some(([a, b]) => (a === i && b === j) || (a === j && b === i))) {
                pairs.push([i, j]);
              }
            }
          }
        }
      }
    }
  }

  return pairs;
}
