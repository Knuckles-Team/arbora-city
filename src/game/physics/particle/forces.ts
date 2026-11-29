// GAME-PHYSICS-PARTICLE-R003 — Apply forces to particles (gravity, drag, wind, etc.)
// spec: GAME-PHYSICS-PARTICLE-R003

import { type ParticlePosition } from './position.js';

export interface ForceVector {
  fx: number;
  fy: number;
  fz: number;
}

export interface ParticleForceConfig {
  gravity: number;
  drag: number;
  wind?: ForceVector;
  buoyancy?: number;
  thrust?: ForceVector;
}

/**
 * Apply a force vector to a particle's velocity.
 * F = ma => a = F/m, v += a * dt
 */
export function applyForce(
  particle: ParticlePosition,
  force: ForceVector,
  mass: number,
  deltaTime: number,
): ParticlePosition {
  if (mass <= 0) return particle;

  const ax = (force.fx / mass) * deltaTime;
  const ay = (force.fy / mass) * deltaTime;
  const az = (force.fz / mass) * deltaTime;

  return {
    x: particle.x,
    y: particle.y,
    z: particle.z,
    vx: particle.vx + ax,
    vy: particle.vy + ay,
    vz: particle.vz + az,
  };
}

/**
 * Apply the full set of environmental forces to a particle.
 */
export function applyForces(
  particle: ParticlePosition,
  config: ParticleForceConfig,
): ParticlePosition {
  let result: ParticlePosition = { ...particle };

  // Gravity (always applied downward)
  const gravityForce: ForceVector = { fx: 0, fy: config.gravity, fz: 0 };
  result = applyForce(result, gravityForce, 1, 0.016); // fixed timestep ~60fps

  // Drag (opposes velocity)
  const dragForce: ForceVector = {
    fx: -result.vx * config.drag,
    fy: -result.vy * config.drag,
    fz: -result.vz * config.drag,
  };
  result = applyForce(result, dragForce, 1, 0.016);

  // Wind (constant directional force)
  if (config.wind) {
    result = applyForce(result, config.wind, 1, 0.016);
  }

  // Buoyancy (upward force counteracting gravity)
  if (config.buoyancy && config.buoyancy > 0) {
    const buoyancyForce: ForceVector = { fx: 0, fy: config.buoyancy, fz: 0 };
    result = applyForce(result, buoyancyForce, 1, 0.016);
  }

  // Thrust (propulsion force)
  if (config.thrust) {
    result = applyForce(result, config.thrust, 1, 0.016);
  }

  return result;
}

/**
 * Calculate the terminal velocity for a particle with given drag.
 * terminalVelocity = sqrt(mass * |gravity| / drag)
 */
export function calculateTerminalVelocity(
  mass: number,
  gravity: number,
  drag: number,
): number {
  if (drag <= 0) return Infinity;
  return Math.sqrt((mass * Math.abs(gravity)) / drag);
}

/**
 * Clamp velocity to prevent numerical instability.
 */
export function clampVelocity(
  particle: ParticlePosition,
  maxSpeed: number,
): ParticlePosition {
  const speed = Math.sqrt(
    particle.vx * particle.vx +
    particle.vy * particle.vy +
    particle.vz * particle.vz,
  );

  if (speed > maxSpeed && speed > 0) {
    const scale = maxSpeed / speed;
    return {
      ...particle,
      vx: particle.vx * scale,
      vy: particle.vy * scale,
      vz: particle.vz * scale,
    };
  }

  return particle;
}
