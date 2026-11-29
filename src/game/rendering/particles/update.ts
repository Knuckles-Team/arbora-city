// GAME-RENDERING-PARTICLES-R003 — Particle update
// spec: GAME-RENDERING-PARTICLES-R003

import { type Particle } from './spawn.js';
import { ParticleBehavior } from './define.js';

/** Physics configuration for particle updates. */
export interface ParticleUpdateConfig {
  /** Time step in seconds. */
  deltaTime: number;
  /** Gravity (world units per second squared, positive = down). */
  gravity: number;
  /** Air resistance coefficient. */
  drag: number;
  /** Wind direction and strength. */
  wind?: { x: number; y: number; z: number };
}

/**
 * Update all particles by their velocity and gravity.
 * Modifies particles in place.
 * @param particles - Array of particles to update.
 * @param config - Physics configuration.
 * @returns Number of particles updated.
 */
export function updateParticles(
  particles: Particle[],
  config: ParticleUpdateConfig,
): number {
  let updated = 0;
  const dt = config.deltaTime;
  const gravity = config.gravity;
  const drag = Math.min(config.drag, 0.99);
  const wind = config.wind ?? { x: 0, y: 0, z: 0 };

  for (const particle of particles) {
    if (!particle.active) continue;

    // Reduce lifetime
    particle.lifeRemaining -= dt;
    if (particle.lifeRemaining <= 0) {
      particle.active = false;
      continue;
    }

    // Apply gravity (with type influence)
    const particleGravity = gravity * particle.type.gravityInfluence;
    particle.vy -= particleGravity * dt;

    // Apply wind
    if (wind) {
      particle.vx += wind.x * dt * 0.1;
      particle.vy += wind.y * dt * 0.1;
      particle.vz += wind.z * dt * 0.1;
    }

    // Apply drag (air resistance)
    const dragFactor = Math.max(0, 1 - drag * dt);
    particle.vx *= dragFactor;
    particle.vy *= dragFactor;
    particle.vz *= dragFactor;

    // Update position
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.z += particle.vz * dt;

    // Behavior-specific updates
    switch (particle.type.behavior) {
      case ParticleBehavior.FloatUp:
        // Slowly decelerate upward movement
        particle.vy *= 0.995;
        break;
      case ParticleBehavior.Curve:
        // Add slight horizontal oscillation
        particle.vx += Math.sin(particle.maxLife - particle.lifeRemaining) * 0.01;
        break;
    }

    // Update rotation
    if (particle.type.rotates) {
      particle.rotation += dt * 2;
    }

    updated++;
  }

  return updated;
}

/**
 * Update a single particle.
 * @param particle - Particle to update.
 * @param config - Physics configuration.
 */
export function updateSingleParticle(
  particle: Particle,
  config: ParticleUpdateConfig,
): void {
  if (!particle.active) return;

  const dt = config.deltaTime;
  const gravity = config.gravity * particle.type.gravityInfluence;
  const dragFactor = Math.max(0, 1 - Math.min(config.drag, 0.99) * dt);

  particle.lifeRemaining -= dt;
  if (particle.lifeRemaining <= 0) {
    particle.active = false;
    return;
  }

  particle.vy -= gravity * dt;
  particle.vx *= dragFactor;
  particle.vy *= dragFactor;
  particle.vz *= dragFactor;

  particle.x += particle.vx * dt;
  particle.y += particle.vy * dt;
  particle.z += particle.vz * dt;

  if (particle.type.rotates) {
    particle.rotation += dt * 2;
  }
}

/**
 * Clamp all particle positions to world bounds.
 * @param particles - Particles to clamp.
 * @param bounds - World bounds.
 */
export function clampParticlePositions(
  particles: Particle[],
  bounds: {
    minX: number; maxX: number;
    minY: number; maxY: number;
    minZ: number; maxZ: number;
  },
): void {
  for (const p of particles) {
    if (!p.active) continue;

    if (p.x < bounds.minX) { p.x = bounds.minX; p.vx *= -0.3; }
    if (p.x > bounds.maxX) { p.x = bounds.maxX; p.vx *= -0.3; }
    if (p.y < bounds.minY) { p.y = bounds.minY; p.vy *= -0.3; }
    if (p.y > bounds.maxY) { p.y = bounds.maxY; p.vy *= -0.3; }
    if (p.z < bounds.minZ) { p.z = bounds.minZ; p.vz *= -0.3; }
    if (p.z > bounds.maxZ) { p.z = bounds.maxZ; p.vz *= -0.3; }
  }
}
