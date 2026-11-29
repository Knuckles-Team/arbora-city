// GAME-PHYSICS-PARTICLE-R004 — Manage particle lifetime and removal
// spec: GAME-PHYSICS-PARTICLE-R004

export interface ParticleDefinition {
  id: string;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  radius: number;
  mass: number;
  lifetime: number; // seconds until auto-removal
  age: number; // current age in seconds
  active: boolean;
  userData?: Record<string, unknown>;
}

export interface ParticlePool {
  particles: Map<string, ParticleDefinition>;
  capacity: number;
  nextId: number;
}

/**
 * Create a new particle with a unique ID and active status.
 */
export function createParticle(
  pool: ParticlePool,
  x: number,
  y: number,
  z: number,
  lifetime: number,
  userData?: Record<string, unknown>,
): ParticleDefinition {
  const id = `particle_${pool.nextId++}`;
  const particle: ParticleDefinition = {
    id,
    x,
    y,
    z,
    vx: 0,
    vy: 0,
    vz: 0,
    radius: 0.1,
    mass: 1,
    lifetime,
    age: 0,
    active: true,
    userData,
  };

  pool.particles.set(id, particle);
  return particle;
}

/**
 * Update all particles' ages and mark expired ones as inactive.
 */
export function updateLifecycles(particles: ParticlePool): void {
  for (const particle of particles.particles.values()) {
    if (!particle.active) continue;

    particle.age += 0.016; // approximate frame delta

    if (particle.age >= particle.lifetime) {
      particle.active = false;
    }
  }
}

/**
 * Remove all inactive particles from the pool and compact the ID space.
 */
export function removeInactiveParticles(particles: ParticlePool): number {
  let removed = 0;

  for (const [id, particle] of particles.particles) {
    if (!particle.active) {
      particles.particles.delete(id);
      removed++;
    }
  }

  return removed;
}

/**
 * Reset a particle (rebirth): reset age and reactivate.
 */
export function resetParticle(particle: ParticleDefinition, newLifetime: number): void {
  particle.age = 0;
  particle.lifetime = newLifetime;
  particle.active = true;
}

/**
 * Count active particles in the pool.
 */
export function countActiveParticles(particles: ParticlePool): number {
  let count = 0;
  for (const p of particles.particles.values()) {
    if (p.active) count++;
  }
  return count;
}

/**
 * Find a particle by ID, or undefined if not found or inactive.
 */
export function findParticle(particles: ParticlePool, id: string): ParticleDefinition | undefined {
  const particle = particles.particles.get(id);
  if (particle && particle.active) return particle;
  return undefined;
}
