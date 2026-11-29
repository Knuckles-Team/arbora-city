// GAME-PHYSICS-PARTICLE-R001 — Position update for particles
// spec: GAME-PHYSICS-PARTICLE-R001

export interface ParticlePosition {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
}

export interface ParticleUpdateConfig {
  deltaTime: number;
  gravity?: number;
  dragCoefficient?: number;
}

/**
 * Update a particle's position based on its velocity and applied forces.
 * Uses Euler integration for position update within one frame.
 */
export function updateParticlePosition(
  particle: ParticlePosition,
  config: ParticleUpdateConfig,
): ParticlePosition {
  const dt = config.deltaTime;

  // Apply gravity to vertical velocity
  const effectiveGravity = config.gravity ?? -9.81;
  const vy = particle.vy + effectiveGravity * dt;

  // Apply drag (damping) to all velocity components
  const drag = config.dragCoefficient ?? 0.02;
  if (drag > 0) {
    const dragFactor = Math.max(0, 1 - drag * dt);
    particle.vx *= dragFactor;
    particle.vy *= dragFactor;
    particle.vz *= dragFactor;
  }

  // Update position
  const newX = particle.x + particle.vx * dt;
  const newY = particle.y + vy * dt;
  const newZ = particle.z + particle.vz * dt;

  return {
    x: newX,
    y: newY,
    z: newZ,
    vx: particle.vx,
    vy,
    vz: particle.vz,
  };
}

/**
 * Clamp position to world bounds.
 */
export function clampPosition(
  particle: ParticlePosition,
  bounds: { minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number },
): ParticlePosition {
  let { x, y, z, vx, vy, vz } = particle;

  if (x < bounds.minX) { x = bounds.minX; vx *= -0.5; }
  if (x > bounds.maxX) { x = bounds.maxX; vx *= -0.5; }
  if (y < bounds.minY) { y = bounds.minY; vy *= -0.5; }
  if (y > bounds.maxY) { y = bounds.maxY; vy *= -0.5; }
  if (z < bounds.minZ) { z = bounds.minZ; vz *= -0.5; }
  if (z > bounds.maxZ) { z = bounds.maxZ; vz *= -0.5; }

  return { x, y, z, vx, vy, vz };
}
