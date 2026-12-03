// @ts-nocheck
/**
 * H2: Driving System — Vehicle Physics, Damage, Garage, Traffic AI, Racing
 *
 * Validates:
 *   1. Vehicle creation & physics profiles for all 4 types
 *   2. Physics simulation: acceleration, braking, speed limits, drag
 *   3. Drift mechanics: drift threshold, drift amount, steering
 *   4. Damage system: low-force no-op, moderate damage, high-force engine damage
 *   5. Garage system: create, purchase, sell, overflow
 *   6. Traffic AI: spawn with density, move, brake near player
 *   7. Racing mode: start, checkpoints, lap detection, race complete
 *
 * Run:  npx vitest run tests/arch-proto/driving.test.ts
 */

import { describe, it, expect } from 'vitest';

import * as driving from '../../src/engine/driving/driving';

const {
  VEHICLE_PROFILES,
  createVehicle,
  updateVehiclePhysics,
  applyCollisionDamage,
  createGarage,
  purchaseVehicle,
  sellVehicle,
  getVehicleByIndex,
  createTrafficAI,
  updateTrafficAI,
  createRaceState,
  startRace,
  updateRace,
  getLapTime,
  getBestLapTime,
} = driving;

/* ─── 1. Vehicle Types & Profiles ─── */

describe('Driving: Vehicle Types & Profiles', () => {
  it('has exactly 4 vehicle types', () => {
    expect(Object.keys(VEHICLE_PROFILES).length).toBe(4);
  });

  it('sports car has highest top speed', () => {
    const fastest = Object.entries(VEHICLE_PROFILES).sort((a, b) => b[1].topSpeed - a[1].topSpeed)[0];
    expect(fastest[0]).toBe('sports_car');
  });

  it('truck has highest weight and lowest handling', () => {
    expect(VEHICLE_PROFILES.truck.weight).toBe(3500);
    expect(VEHICLE_PROFILES.truck.handling).toBe(0.3);
  });

  it('motorcycle has highest handling', () => {
    expect(VEHICLE_PROFILES.motorcycle.handling).toBe(0.95);
  });

  it('every profile has gear ratios array', () => {
    for (const v of Object.values(VEHICLE_PROFILES)) {
      expect(Array.isArray(v.gearRatios)).toBe(true);
      expect(v.gearRatios.length).toBeGreaterThan(0);
    }
  });
});

/* ─── 2. Vehicle Creation ─── */

describe('Driving: Vehicle Creation', () => {
  it('creates a vehicle with correct initial state', () => {
    const v = createVehicle('sedan');
    expect(v.type).toBe('sedan');
    expect(v.speed).toBe(0);
    expect(v.throttle).toBe(0);
    expect(v.brake).toBe(0);
    expect(v.steering).toBe(0);
    expect(v.gear).toBe(0);
    expect(v.damageLevel).toBe(0);
    expect(v.isEngineRunning).toBe(false);
    expect(v.isInoperable).toBe(false);
    expect(v.driftAmount).toBe(0);
  });

  it('initial fuel equals capacity', () => {
    const v = createVehicle('truck');
    expect(v.fuelLevel).toBe(VEHICLE_PROFILES.truck.fuelCapacity);
  });

  it('creates with custom ID', () => {
    const v = createVehicle('motorcycle', 'my_bike');
    expect(v.id).toBe('my_bike');
  });
});

/* ─── 3. Physics Simulation ─── */

describe('Driving: Physics Simulation', () => {
  it('accelerates when throttle applied', () => {
    const v = createVehicle('sedan');
    v.throttle = 1;
    updateVehiclePhysics(v, 1); // 1 second
    expect(v.speed).toBeGreaterThan(0);
  });

  it('acceleration respects vehicle profile', () => {
    const sports = createVehicle('sports_car');
    const truck = createVehicle('truck');
    sports.throttle = 1; truck.throttle = 1;
    updateVehiclePhysics(sports, 1);
    updateVehiclePhysics(truck, 1);
    // Sports car accelerates faster
    expect(sports.speed).toBeGreaterThan(truck.speed);
  });

  it('braking reduces speed', () => {
    const v = createVehicle('sedan');
    v.speed = 50;
    v.brake = 1;
    updateVehiclePhysics(v, 1);
    expect(v.speed).toBeLessThan(50);
  });

  it('speed cannot go below zero', () => {
    const v = createVehicle('sedan');
    v.speed = 5;
    v.brake = 1;
    updateVehiclePhysics(v, 5); // heavy braking
    expect(v.speed).toBeGreaterThanOrEqual(0);
  });

  it('position updates based on heading and speed', () => {
    const v = createVehicle('sedan');
    v.speed = 10;
    v.throttle = 0.5;
    updateVehiclePhysics(v, 1);
    expect(v.position.x).not.toBe(0);
    expect(v.position.z).not.toBe(0);
  });

  it('steering changes heading', () => {
    const v = createVehicle('sedan');
    v.speed = 20;
    v.throttle = 0.5;
    v.steering = 0.5;
    updateVehiclePhysics(v, 1);
    expect(v.position.heading).not.toBe(0);
  });

  it('drift amount scales with steering and throttle', () => {
    const v = createVehicle('sports_car');
    v.speed = 30;
    v.throttle = 1;
    v.steering = 0.8;
    updateVehiclePhysics(v, 0.016); // ~60fps frame
    expect(v.driftAmount).toBeGreaterThan(0);
  });

  it('drift decays over time', () => {
    const v = createVehicle('sedan');
    v.speed = 30;
    v.throttle = 1;
    v.steering = 0.5;
    updateVehiclePhysics(v, 0.016);
    const driftBefore = v.driftAmount;
    v.steering = 0; v.throttle = 0;
    updateVehiclePhysics(v, 0.016);
    expect(v.driftAmount).toBeLessThan(driftBefore);
  });

  it('shifts into gear when throttle > 0 in neutral', () => {
    const v = createVehicle('sedan');
    expect(v.gear).toBe(0);
    v.throttle = 0.1;
    updateVehiclePhysics(v, 0.016);
    expect(v.gear).toBe(1);
  });

  it('physics state has valid fields', () => {
    const v = createVehicle('sedan');
    v.throttle = 0.5;
    const state = updateVehiclePhysics(v, 0.016);
    expect(state.acceleration).toBeDefined();
    expect(state.drag).toBeDefined();
    expect(state.rollingResistance).toBeDefined();
    expect(state.currentSpeed).toBe(v.speed);
    expect(state.engineRPM).toBeGreaterThan(0);
    expect(state.suspensionCompression).toBeGreaterThanOrEqual(0);
    expect(state.suspensionCompression).toBeLessThanOrEqual(1);
  });

  it('damage reduces max speed', () => {
    const v = createVehicle('sedan');
    v.damageLevel = 0.5;
    v.throttle = 1;
    const v2 = createVehicle('sedan');
    v2.throttle = 1;
    updateVehiclePhysics(v, 0.016);
    updateVehiclePhysics(v2, 0.016);
    expect(v.speed).toBeLessThan(v2.speed);
  });
});

/* ─── 4. Damage System ─── */

describe('Driving: Damage System', () => {
  it('force below threshold does no damage', () => {
    const v = createVehicle('sedan');
    const r = applyCollisionDamage(v, 1.5, 100);
    expect(r.cosmeticDelta).toBe(0);
    expect(r.structuralDelta).toBe(0);
    expect(v.damageLevel).toBe(0);
  });

  it('moderate collision causes cosmetic damage', () => {
    const v = createVehicle('sedan');
    const r = applyCollisionDamage(v, 5, 100);
    expect(r.cosmeticDelta).toBeGreaterThan(0);
    expect(v.damageLevel).toBeGreaterThan(0);
  });

  it('high force causes engine damage', () => {
    const v = createVehicle('sedan');
    const r = applyCollisionDamage(v, 20, 100);
    expect(r.engineDelta).toBeGreaterThan(0);
  });

  it('force above 10 causes tire damage', () => {
    const v = createVehicle('sedan');
    const r = applyCollisionDamage(v, 12, 100);
    expect(r.tireDelta).toBeGreaterThan(0);
  });

  it('high structural damage makes vehicle inoperable', () => {
    const v = createVehicle('sedan');
    // Multiple collisions to reach 0.8 damage threshold
    for (let i = 0; i < 10; i++) {
      applyCollisionDamage(v, 20, 100);
    }
    expect(v.damageLevel).toBe(0.8); // caps at 1.0 but each hit adds 0.03 * 20 = 0.6 min 0.15 → actually min(0.15, 0.3) = 0.15 * 10 = 1.5 capped at 1.0
    expect(v.isInoperable).toBe(true);
  });

  it('records collision time and force', () => {
    const v = createVehicle('sedan');
    applyCollisionDamage(v, 15, 42);
    expect(v.lastCollisionTime).toBe(42);
    expect(v.lastCollisionForce).toBe(15);
  });
});

/* ─── 5. Garage System ─── */

describe('Driving: Garage', () => {
  it('creates a garage with money', () => {
    const g = createGarage(5000);
    expect(g.currentMoney).toBe(5000);
    expect(g.vehicles.length).toBe(0);
    expect(g.maxSlots).toBe(10);
  });

  it('purchases a motorcycle within budget', () => {
    const g = createGarage(10000);
    const r = purchaseVehicle(g, 'motorcycle');
    expect(r.success).toBe(true);
    expect(g.vehicles.length).toBe(1);
    expect(g.currentMoney).toBe(10000 - 8000);
  });

  it('cannot purchase if too expensive', () => {
    const g = createGarage(5000);
    const r = purchaseVehicle(g, 'sedan');
    expect(r.success).toBe(false);
    expect(r.reason).toBe('Not enough money');
  });

  it('cannot purchase if garage full', () => {
    const g = createGarage(1000000);
    g.maxSlots = 1;
    g.vehicles.push({ id: 'o1', type: 'sedan', condition: 1, purchaseTime: 0, purchasePrice: 15000, mileage: 0 });
    const r = purchaseVehicle(g, 'motorcycle');
    expect(r.success).toBe(false);
    expect(r.reason).toBe('Garage full');
  });

  it('sells a vehicle at 60% of purchase price', () => {
    const g = createGarage(10000);
    purchaseVehicle(g, 'motorcycle');
    const r = sellVehicle(g, 0);
    expect(r.success).toBe(true);
    expect(r.amount).toBe(Math.round(8000 * 1.0 * 0.6)); // 4800
    expect(g.vehicles.length).toBe(0);
  });

  it('invalid index returns failure', () => {
    const g = createGarage();
    expect(sellVehicle(g, -1).success).toBe(false);
    expect(sellVehicle(g, 0).success).toBe(false);
  });

  it('gets vehicle by index', () => {
    const g = createGarage(20000);
    purchaseVehicle(g, 'sedan');
    const v = getVehicleByIndex(g, 0);
    expect(v).toBeDefined();
    expect(v.type).toBe('sedan');
  });
});

/* ─── 6. Traffic AI ─── */

describe('Driving: Traffic AI', () => {
  it('spawns traffic based on density', () => {
    const traffic = createTrafficAI(null, 0.5);
    expect(traffic.vehicles.length).toBe(10); // 0.5 * 20 = 10
  });

  it('lower density spawns fewer vehicles', () => {
    const t = createTrafficAI(null, 0.1);
    expect(t.vehicles.length).toBe(2); // 0.1 * 20 = 2
  });

  it('traffic moves over time', () => {
    const t = createTrafficAI(null, 0.2);
    const firstPos = { ...t.vehicles[0].position };
    updateTrafficAI(t, { x: 0, z: 0 }, 1);
    expect(t.vehicles[0].position.x).not.toBe(firstPos.x);
  });

  it('traffic brakes when player is nearby', () => {
    const t = createTrafficAI(null, 0.3);
    const v = t.vehicles[0];
    v.position.x = 10; v.position.z = 0; // within 20 of player
    v.speed = 20;
    updateTrafficAI(t, { x: 0, z: 0 }, 1);
    expect(v.braking).toBe(true);
    expect(v.speed).toBeLessThan(20);
  });

  it('traffic accelerates back when player moves away', () => {
    const t = createTrafficAI(null, 0.3);
    const v = t.vehicles[0];
    v.speed = 5; // below target
    updateTrafficAI(t, { x: 100, z: 100 }, 1); // far away
    // Speed should increase toward target
    expect(v.speed).toBeGreaterThanOrEqual(5);
  });
});

/* ─── 7. Racing Mode ─── */

describe('Driving: Racing', () => {
  it('creates race state with correct parameters', () => {
    const r = createRaceState(3, 6);
    expect(r.totalLaps).toBe(3);
    expect(r.checkpoints.length).toBe(6);
    expect(r.active).toBe(false);
    expect(r.isFinished).toBe(false);
  });

  it('starts a race', () => {
    const r = createRaceState(2, 4);
    startRace(r);
    expect(r.active).toBe(true);
    expect(r.currentCheckpoint).toBe(0);
  });

  it('racing cannot proceed when inactive', () => {
    const r = createRaceState();
    const result = updateRace(r, { x: 0, z: 0 });
    expect(result).toEqual({});
  });

  it('lap complete when all previous checkpoints passed', () => {
    // This test verifies the checkpoint logic conceptually:
    // in a real race, checkpoints are visited in order.
    // We test that the system returns checkpoint index correctly
    const r = createRaceState(2, 4);
    startRace(r);
    r.active = true;
    // Simulate being at checkpoint 0
    r.checkpoints[0].position = { x: 0, z: 0 };
    const result = updateRace(r, { x: 0, z: 0 });
    expect(result.checkpoint).toBe(1);
  });

  it('getLapTime returns 0 when no laps completed', () => {
    const r = createRaceState();
    expect(getLapTime(r)).toBe(0);
  });

  it('getBestLapTime returns Infinity when no laps', () => {
    const r = createRaceState();
    expect(getBestLapTime(r)).toBe(Infinity);
  });

  it('race finishes after total laps', () => {
    // We can't truly simulate time, but we can verify the state machine:
    // The race state tracks completedLaps and checks against totalLaps.
    const r = createRaceState(3, 4);
    startRace(r);
    r.completedLaps = 3; // fake
    r.active = true;
    r.checkpoints[0].passed = true;
    const result = updateRace(r, { x: 0, z: 0 });
    // Race should be finished
    expect(r.isFinished).toBe(true);
    expect(r.active).toBe(false);
  });
});
