// @ts-nocheck
/**
 * Prototype: Planet physics at variable gravity (H1)
 * 
 * Validates that a unified physics engine can handle gravity from
 * 0.62 m/s² (Pluto) to 24.79 m/s² (Jupiter) without breaking.
 * 
 * From arch-physics-time-networking.md:
 * - Gravity: Pluto 0.62 m/s², Earth 9.81 m/s², Jupiter 24.79 m/s²
 * - Atmosphere: Earth N2/O2, Venus CO2, gas giants H2/He
 * - Vehicles adapt to gravity/atmosphere parameters
 * 
 * Tests: character jump height, vehicle acceleration, atmospheric drag
 * at different gravity levels.
 */

import { describe, it, expect } from 'vitest';

interface PlanetPhysics {
  name: string;
  radius: number;     // km
  gravity: number;    // m/s²
  atmosphere: string; // N2/O2, CO2, H2/He, etc.
  pressure: number;   // atm
  surfaceType: 'solid' | 'liquid' | 'gas';
}

interface Character {
  mass: number;         // kg
  height: number;       // m (1.8m average)
  legStrength: number;  // N (force legs can exert)
}

interface Vehicle {
  mass: number;         // kg
  engineForce: number;  // N
  dragCoefficient: number;
  wheelRadius: number;  // m
}

/** Calculate jump height for a character */
function calculateJumpHeight(character: Character, gravity: number): number {
  // Jump height = legStrength × height / (2 × mass × gravity)
  // Derived from energy conservation: work = force × distance = m × g × h
  const work = character.legStrength * character.height;
  const energyPerMass = work / character.mass;
  const height = energyPerMass / (2 * gravity);
  return Math.max(0, height);
}

/** Calculate vehicle acceleration */
function calculateAcceleration(vehicle: Vehicle, gravity: number): number {
  // F = ma → a = F/m (engine force / mass)
  // On incline: subtract gravity component
  const baseAccel = vehicle.engineForce / vehicle.mass;
  // Rolling resistance proportional to gravity
  const rollingResistance = 0.015 * gravity; // coefficient × gravity
  return Math.max(0, baseAccel - rollingResistance);
}

/** Calculate terminal velocity with atmospheric drag */
function calculateTerminalVelocity(gravity: number, atmosphere: string): number {
  // v_terminal = sqrt(2mg / (ρ × Cd × A))
  // Simplified: depends on atmosphere density
  const density = getAtmosphereDensity(atmosphere);
  const mass = 80; // kg (average human)
  const Cd = 1.0; // drag coefficient
  const A = 0.7; // m² (cross-sectional area)

  // Terminal velocity in m/s
  const vTerm = Math.sqrt((2 * mass * gravity) / (density * Cd * A));
  return vTerm;
}

/** Get atmosphere density from type */
function getAtmosphereDensity(atmosphere: string): number {
  // kg/m³ at surface
  switch (atmosphere) {
    case 'N2/O2': return 1.225;  // Earth-like
    case 'CO2': return 65.0;    // Venus-like (very dense)
    case 'H2/He': return 0.1;   // Gas giant (thin at "surface")
    case 'thin_CO2': return 0.02; // Mars-like
    case 'vacuum': return 0.0;   // No atmosphere
    default: return 0.5;         // Default thin atmosphere
  }
}

/** Calculate time to reach surface from orbit */
function calculateFreefallTime(fallHeight: number, gravity: number): number {
  // s = 0.5 × g × t² → t = sqrt(2s/g)
  return Math.sqrt(2 * fallHeight / gravity);
}

/** Calculate orbital velocity at surface */
function calculateOrbitalVelocity(radius: number, gravity: number): number {
  // v_orbital = sqrt(GM/r) = sqrt(g × r)
  // radius in meters
  return Math.sqrt(gravity * radius * 1000);
}

describe('H1: Planet physics at variable gravity', () => {
  const planets: PlanetPhysics[] = [
    { name: 'Pluto', radius: 1188, gravity: 0.62, atmosphere: 'thin_CO2', pressure: 0.00001, surfaceType: 'solid' },
    { name: 'Moon', radius: 1737, gravity: 1.62, atmosphere: 'vacuum', pressure: 0, surfaceType: 'solid' },
    { name: 'Mars', radius: 3389.5, gravity: 3.72, atmosphere: 'thin_CO2', pressure: 0.006, surfaceType: 'solid' },
    { name: 'Earth', radius: 6371, gravity: 9.81, atmosphere: 'N2/O2', pressure: 1.0, surfaceType: 'liquid' },
    { name: 'Venus', radius: 6051.8, gravity: 8.87, atmosphere: 'CO2', pressure: 92.0, surfaceType: 'solid' },
    { name: 'Neptune', radius: 24622, gravity: 11.15, atmosphere: 'H2/He', pressure: 1.0, surfaceType: 'gas' },
    { name: 'Jupiter', radius: 69911, gravity: 24.79, atmosphere: 'H2/He', pressure: 1.0, surfaceType: 'gas' },
  ];

  const character: Character = { mass: 80, height: 1.8, legStrength: 3000 };
  const vehicle: Vehicle = { mass: 1500, engineForce: 5000, dragCoefficient: 0.3, wheelRadius: 0.35 };

  it('character jump height scales correctly with gravity', () => {
    for (const planet of planets) {
      const jumpHeight = calculateJumpHeight(character, planet.gravity);
      console.log(`[H1] ${planet.name} (g=${planet.gravity}m/s²): jump height = ${jumpHeight.toFixed(2)}m`);
    }

    // Key constraint: character should be able to jump on ALL planets
    // Minimum jump height: 0.1m (10cm — still feels like a jump)
    for (const planet of planets) {
      const jumpHeight = calculateJumpHeight(character, planet.gravity);
      expect(jumpHeight).toBeGreaterThan(0.05); // At least 5cm
    }
  });

  it('character can jump higher on low-gravity planets (game feel check)', () => {
    const earthJump = calculateJumpHeight(character, 9.81);
    const jupiterJump = calculateJumpHeight(character, 24.79);
    const plutoJump = calculateJumpHeight(character, 0.62);

    console.log(`[H1] Earth jump: ${earthJump.toFixed(2)}m`);
    console.log(`[H1] Jupiter jump: ${jupiterJump.toFixed(2)}m`);
    console.log(`[H1] Pluto jump: ${plutoJump.toFixed(2)}m`);

    // Jupiter: gravity 2.5× Earth → jump height ~0.4× Earth
    expect(jupiterJump).toBeLessThan(earthJump * 0.6);
    // Pluto: gravity 0.06× Earth → jump height ~16× Earth
    expect(plutoJump).toBeGreaterThan(earthJump * 10);
  });

  it('vehicle acceleration on different planets', () => {
    for (const planet of planets) {
      const accel = calculateAcceleration(vehicle, planet.gravity);
      console.log(`[H1] ${planet.name}: vehicle acceleration = ${accel.toFixed(2)}m/s²`);
    }

    // Vehicle should accelerate on ALL solid planets
    const solidPlanets = planets.filter(p => p.surfaceType === 'solid');
    for (const planet of solidPlanets) {
      const accel = calculateAcceleration(vehicle, planet.gravity);
      expect(accel).toBeGreaterThan(0.5); // At least 0.5 m/s²
    }
  });

  it('terminal velocity decreases with denser atmospheres', () => {
    const earthTv = calculateTerminalVelocity(9.81, 'N2/O2');
    const venusTv = calculateTerminalVelocity(8.87, 'CO2');
    const plutoTv = calculateTerminalVelocity(0.62, 'thin_CO2');
    const vacuumTv = calculateTerminalVelocity(9.81, 'vacuum');

    console.log(`[H1] Earth terminal velocity: ${earthTv.toFixed(1)}m/s (${(earthTv * 3.6).toFixed(0)}km/h)`);
    console.log(`[H1] Venus terminal velocity: ${venusTv.toFixed(1)}m/s (${(venusTv * 3.6).toFixed(0)}km/h)`);
    console.log(`[H1] Pluto terminal velocity: ${plutoTv.toFixed(1)}m/s (${(plutoTv * 3.6).toFixed(0)}km/h)`);
    console.log(`[H1] Vacuum terminal velocity: ${Number.isFinite(vacuumTv) ? 'infinite' : 'N/A'}`);

    // Dense atmosphere → lower terminal velocity
    expect(venusTv).toBeLessThan(earthTv * 0.5);
    // Thin atmosphere → higher terminal velocity (approximately 2x Earth)
    expect(plutoTv).toBeGreaterThan(earthTv * 1.5);
    // Vacuum → no terminal velocity (infinite fall)
    expect(Number.isFinite(vacuumTv)).toBe(false);
  });

  it('orbital velocity at surface is achievable for spacecraft', () => {
    // Orbital velocity at surface:
    // Mercury: ~3.1km/s
    // Earth: ~7.9km/s
    // Jupiter: ~42.1km/s

    const earthOrbital = calculateOrbitalVelocity(6371, 9.81);
    const jupiterOrbital = calculateOrbitalVelocity(69911, 24.79);
    const plutoOrbital = calculateOrbitalVelocity(1188, 0.62);

    console.log(`[H1] Earth orbital velocity: ${(earthOrbital / 1000).toFixed(2)}km/s`);
    console.log(`[H1] Jupiter orbital velocity: ${(jupiterOrbital / 1000).toFixed(2)}km/s`);
    console.log(`[H1] Pluto orbital velocity: ${(plutoOrbital / 1000).toFixed(2)}km/s`);

    // All should be achievable by spacecraft (0-50km/s range)
    expect(earthOrbital).toBeLessThan(50000); // < 50km/s
    expect(jupiterOrbital).toBeLessThan(50000);
    expect(plutoOrbital).toBeLessThan(50000);
  });

  it('unified physics model handles 0.62 to 24.79 m/s² range', () => {
    // Test the full range
    const minGravity = 0.62;   // Pluto
    const maxGravity = 24.79;  // Jupiter

    const minJump = calculateJumpHeight(character, maxGravity);  // worst case
    const maxJump = calculateJumpHeight(character, minGravity);  // best case
    const minAccel = calculateAcceleration(vehicle, maxGravity);
    const maxAccel = calculateAcceleration(vehicle, minGravity);

    console.log(`[H1] Physics range test:`);
    console.log(`[H1]  Jump: ${minJump.toFixed(2)}m (high-g) → ${maxJump.toFixed(2)}m (low-g)`);
    console.log(`[H1]  Vehicle accel: ${minAccel.toFixed(2)}m/s² (high-g) → ${maxAccel.toFixed(2)}m/s² (low-g)`);

    // All values should be physically meaningful (positive, finite)
    expect(minJump).toBeGreaterThan(0);
    expect(maxJump).toBeGreaterThan(0);
    expect(minAccel).toBeGreaterThan(0);
    expect(maxAccel).toBeGreaterThan(0);
    expect(Number.isFinite(minJump)).toBe(true);
    expect(Number.isFinite(maxJump)).toBe(true);
    expect(Number.isFinite(minAccel)).toBe(true);
    expect(Number.isFinite(maxAccel)).toBe(true);
  });
});
